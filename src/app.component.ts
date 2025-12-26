
import { Component, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherService } from './services/weather.service';
import { WeatherDisplayComponent } from './components/weather-display.component';
import { FormsModule } from '@angular/forms';

const HISTORY_KEY = 'weather_search_history';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, WeatherDisplayComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private weatherService = inject(WeatherService);
  
  isDark = signal(true);
  searchQuery = signal('London');
  isLoading = signal(false);
  weatherData = signal<any>(null);
  error = signal<string | null>(null);
  searchHistory = signal<string[]>([]);

  constructor() {
    // Load history from localStorage
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) {
      try {
        this.searchHistory.set(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse search history', e);
      }
    }

    this.fetchWeather();
    
    // Sync theme with document class
    effect(() => {
      const isDark = this.isDark();
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
    });

    // Sync history with localStorage
    effect(() => {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.searchHistory()));
    });
  }

  toggleTheme() {
    this.isDark.update(v => !v);
  }

  async fetchWeather(queryOverride?: string) {
    const query = (queryOverride || this.searchQuery()).trim();
    if (!query) return;

    if (queryOverride) {
      this.searchQuery.set(queryOverride);
    }

    this.isLoading.set(true);
    this.error.set(null);
    
    try {
      const data = await this.weatherService.getWeatherForecast(query);
      this.weatherData.set(data);
      if (data.location) {
        this.addToHistory(data.location);
      }
    } catch (err: unknown) {
      console.error('Weather Fetch Error:', err);
      this.error.set('Failed to retrieve weather data. Please check the city name and try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  addToHistory(location: string) {
    this.searchHistory.update(prev => {
      const filtered = prev.filter(item => item.toLowerCase() !== location.toLowerCase());
      return [location, ...filtered].slice(0, 6);
    });
  }

  clearHistory() {
    this.searchHistory.set([]);
  }

  async useCurrentLocation() {
    if (!navigator.geolocation) {
      this.error.set('Geolocation is not supported by your browser.');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const query = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        
        try {
          const data = await this.weatherService.getWeatherForecast(query);
          this.weatherData.set(data);
          if (data.location) {
            this.searchQuery.set(data.location);
            this.addToHistory(data.location);
          }
        } catch (err: unknown) {
          console.error('Location Weather Error:', err);
          this.error.set('We found your location but failed to fetch weather data for it.');
        } finally {
          this.isLoading.set(false);
        }
      },
      (err: GeolocationPositionError) => {
        console.error('Geolocation Error:', `Code: ${err.code}, Message: ${err.message}`);
        
        let message = 'Could not retrieve your current location.';
        switch (err.code) {
          case 1:
            message = 'Location access denied. Please enable location permissions in your browser settings.';
            break;
          case 2:
            message = 'Location information is currently unavailable from your device.';
            break;
          case 3:
            message = 'The request to get your location timed out. Please try again.';
            break;
          default:
            if (err.message) message = err.message;
        }
        
        this.error.set(message);
        this.isLoading.set(false);
      },
      { 
        timeout: 10000, 
        enableHighAccuracy: true,
        maximumAge: 30000 
      }
    );
  }

  handleSearch(event: Event) {
    event.preventDefault();
    this.fetchWeather();
  }
}
