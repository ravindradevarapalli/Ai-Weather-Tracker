
import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ForecastChartComponent } from './forecast-chart.component';

@Component({
  selector: 'app-weather-display',
  standalone: true,
  imports: [CommonModule, ForecastChartComponent],
  template: `
    <div class="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <!-- Severe Weather Alerts -->
      @if (data().alerts && data().alerts.length > 0) {
        <div class="space-y-3">
          @for (alert of data().alerts; track $index) {
            <div 
              class="relative overflow-hidden p-5 rounded-2xl bg-opacity-10 border-l-4 transition-all duration-500"
              [class.border-l-red-600]="alert.severity === 'Warning'"
              [class.bg-red-500]="alert.severity === 'Warning'"
              [class.border-l-amber-500]="alert.severity !== 'Warning'"
              [class.bg-amber-500]="alert.severity !== 'Warning'"
            >
              <div class="flex items-start gap-4">
                <div 
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  [class.bg-red-600]="alert.severity === 'Warning'"
                  [class.text-white]="alert.severity === 'Warning'"
                  [class.bg-amber-500]="alert.severity !== 'Warning'"
                  [class.text-slate-900]="alert.severity !== 'Warning'"
                >
                  <i class="fas" [class.fa-triangle-exclamation]="alert.severity === 'Warning'" [class.fa-circle-info]="alert.severity !== 'Warning'"></i>
                </div>
                <div>
                  <h4 class="font-bold text-lg mb-1 text-white">
                    {{ alert.title }}
                  </h4>
                  <p class="text-sm text-slate-400 leading-relaxed">{{ alert.description }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Main Weather Card (Hero Style from Screenshot) -->
      <div class="w-full relative overflow-hidden rounded-[3rem] bg-[#0d0d1a] border border-slate-800/50 p-8 md:p-12 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between relative z-10">
          <!-- Left Content -->
          <div class="flex-1">
            <div class="flex items-center gap-2 text-indigo-400 font-bold mb-6">
              <i class="fas fa-location-arrow text-sm"></i>
              <span class="tracking-widest uppercase text-xs">{{ data().location }}</span>
            </div>
            
            <div class="mb-8">
              <h2 class="text-[8rem] md:text-[10rem] font-bold leading-none text-white tracking-tighter">
                {{ data().current.temp }}°
              </h2>
              
              <div class="flex items-center gap-4 mt-2">
                <div class="px-4 py-2 bg-slate-800/80 text-white rounded-full text-sm font-semibold flex items-center gap-2 border border-slate-700/50">
                   <i class="fas fa-{{ data().current.icon }}"></i>
                   {{ data().current.condition }}
                </div>
                <span class="text-slate-500 text-sm font-medium">Feels like {{ data().current.feelsLike }}°</span>
              </div>
            </div>
          </div>

          <!-- Right Content (Icon/Visual) -->
          <div class="flex items-center justify-center pr-12 opacity-40 md:opacity-100">
             <i class="fas fa-{{ data().current.icon }} text-[12rem] md:text-[16rem] text-slate-800 dark:text-slate-800 drop-shadow-2xl"></i>
          </div>
        </div>

        <!-- Metrics Row (From Screenshot) -->
        <div class="mt-12 grid grid-cols-2 md:grid-cols-4 gap-0 border-t border-slate-800/50 pt-10">
          <div class="flex flex-col items-center justify-center p-4">
            <p class="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Humidity</p>
            <p class="text-3xl md:text-4xl font-bold text-white">{{ data().current.humidity }}%</p>
          </div>
          
          <div class="flex flex-col items-center justify-center p-4 border-l border-slate-800/50">
            <p class="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Wind</p>
            <div class="text-center">
              <div class="flex items-center justify-center gap-2">
                <p class="text-3xl md:text-4xl font-bold text-white">{{ data().current.windSpeed }}</p>
                <span class="text-xs text-slate-600 font-medium">km/h</span>
              </div>
              <div class="flex items-center justify-center gap-1.5 mt-1 text-indigo-400">
                <i class="fas fa-compass text-[10px]"></i>
                <p class="text-[10px] font-bold uppercase tracking-widest">{{ data().current.windDirection }}</p>
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center justify-center p-4 border-l border-slate-800/50">
            <p class="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-bold mb-3">UV Index</p>
            <div class="text-center">
              <p class="text-3xl md:text-4xl font-bold text-white mb-1">{{ data().current.uvIndex }}</p>
              <p class="text-[10px] font-black uppercase tracking-[0.1em]" [class]="uvRiskClass()">
                {{ uvLevel() }}
              </p>
            </div>
          </div>

          <div class="flex flex-col items-center justify-center p-4 border-l border-slate-800/50">
            <p class="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-bold mb-3">Visibility</p>
            <div class="flex items-center justify-center gap-2">
              <p class="text-3xl md:text-4xl font-bold text-white">{{ data().current.visibility }}</p>
              <span class="text-xs text-slate-600 font-medium">km</span>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Insights & Forecast Row -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <!-- Forecast Summary Grid -->
        <div class="space-y-6">
          <h3 class="text-lg font-bold flex items-center gap-2 text-white">
            <i class="fas fa-calendar-alt text-indigo-400"></i>
            5-Day Forecast
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            @for (day of data().forecast; track $index) {
              <div class="p-5 rounded-[1.5rem] bg-[#0d0d1a] border border-slate-800/50 hover:border-indigo-500/30 transition-all flex items-center justify-between group">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 bg-slate-800/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <i class="fas fa-{{ day.icon }} text-xl text-indigo-400"></i>
                  </div>
                  <div>
                    <p class="text-white font-bold text-sm">{{ day.date }}</p>
                    <p class="text-slate-500 text-xs">{{ day.condition }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-bold text-white text-lg">{{ day.high }}°</p>
                  <p class="text-slate-500 text-xs">{{ day.low }}°</p>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- AI Insights Sidebar -->
        <div class="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-8 rounded-[2rem] bg-[#0d0d1a] border border-slate-800/50 relative overflow-hidden group">
            <div class="absolute -right-4 -bottom-4 opacity-[0.03] rotate-12 scale-150 group-hover:rotate-0 transition-transform duration-700">
               <i class="fas fa-shirt text-[10rem] text-white"></i>
            </div>
            <div class="flex items-center gap-3 mb-4 text-indigo-400">
              <i class="fas fa-shirt"></i>
              <h3 class="font-bold uppercase tracking-[0.2em] text-[10px]">AI Outfit Check</h3>
            </div>
            <p class="text-slate-400 leading-relaxed text-sm relative z-10">
              {{ data().insights.outfit }}
            </p>
          </div>
          
          <div class="p-8 rounded-[2rem] bg-[#0d0d1a] border border-slate-800/50 relative overflow-hidden group">
            <div class="absolute -right-4 -bottom-4 opacity-[0.03] -rotate-12 scale-150 group-hover:rotate-0 transition-transform duration-700">
               <i class="fas fa-map-pin text-[10rem] text-white"></i>
            </div>
            <div class="flex items-center gap-3 mb-4 text-emerald-400">
              <i class="fas fa-map-pin"></i>
              <h3 class="font-bold uppercase tracking-[0.2em] text-[10px]">Smart Travel Tip</h3>
            </div>
            <p class="text-slate-400 leading-relaxed text-sm relative z-10">
              {{ data().insights.tip }}
            </p>
          </div>

          <!-- Temperature Trend Chart (Full Width in this section) -->
          <div class="md:col-span-2">
             <app-forecast-chart [forecast]="data().forecast" [isDark]="true"></app-forecast-chart>
          </div>
        </div>
      </div>

      <!-- Data Sources -->
      @if (data().sources && data().sources.length > 0) {
        <div class="mt-8 pt-8 border-t border-slate-900">
          <h4 class="text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em] mb-4">Grounding Sources</h4>
          <div class="flex flex-wrap gap-3">
            @for (source of data().sources; track source.uri) {
              <a [href]="source.uri" target="_blank" class="px-3 py-1.5 rounded-xl bg-[#0d0d1a] border border-slate-800/50 text-slate-500 text-[10px] hover:text-indigo-400 hover:border-indigo-400/50 transition-all flex items-center gap-2">
                <i class="fas fa-link"></i>
                {{ source.title }}
              </a>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class WeatherDisplayComponent {
  data = input.required<any>();
  isDark = input<boolean>(true);

  uvLevel = computed(() => {
    const uv = this.data().current.uvIndex;
    if (uv <= 2) return 'LOW';
    if (uv <= 5) return 'MODERATE';
    if (uv <= 7) return 'HIGH';
    if (uv <= 10) return 'VERY HIGH';
    return 'EXTREME';
  });

  uvRiskClass = computed(() => {
    const uv = this.data().current.uvIndex;
    if (uv <= 2) return 'text-emerald-500';
    if (uv <= 5) return 'text-amber-500';
    if (uv <= 7) return 'text-orange-500';
    return 'text-red-500';
  });
}
