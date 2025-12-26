
import { Component, ElementRef, input, effect, viewChild, afterRenderEffect } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as d3 from 'd3';

@Component({
  selector: 'app-forecast-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full bg-[#0d0d1a] rounded-[2rem] p-8 border border-slate-800/50 shadow-xl transition-all duration-500">
      <div class="flex items-center justify-between mb-8">
        <h4 class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Temperature Trend</h4>
        <div class="flex gap-6">
          <div class="flex items-center gap-2">
            <div class="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">High</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-2.5 h-2.5 rounded-full bg-cyan-500"></div>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Low</span>
          </div>
        </div>
      </div>
      <div #chartContainer class="w-full h-48 md:h-64 relative overflow-hidden">
        <svg #svg class="w-full h-full"></svg>
      </div>
    </div>
  `
})
export class ForecastChartComponent {
  forecast = input.required<any[]>();
  isDark = input<boolean>(true);
  
  svgRef = viewChild.required<ElementRef<SVGElement>>('svg');
  containerRef = viewChild.required<ElementRef<HTMLDivElement>>('chartContainer');

  constructor() {
    effect(() => {
      this.forecast();
      this.drawChart();
    });

    afterRenderEffect(() => {
      this.drawChart();
    });
  }

  private drawChart() {
    const data = this.forecast();
    
    const svgElement = this.svgRef().nativeElement;
    const container = this.containerRef().nativeElement;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    if (width === 0 || height === 0) return;
    
    const margin = { top: 20, right: 20, bottom: 30, left: 30 };

    const svg = d3.select(svgElement);
    svg.selectAll("*").remove();

    const x = d3.scalePoint()
      .domain(data.map(d => d.date))
      .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
      .domain([
        (d3.min(data, d => d.low) ?? 0) - 2,
        (d3.max(data, d => d.high) ?? 0) + 2
      ])
      .range([height - margin.bottom, margin.top]);

    // Area between High and Low
    const area = d3.area<any>()
      .x(d => x(d.date) ?? 0)
      .y0(d => y(d.high))
      .y1(d => y(d.low))
      .curve(d3.curveCardinal);

    svg.append("path")
      .datum(data)
      .attr("fill", "rgba(99, 102, 241, 0.05)")
      .attr("d", area);

    // Grid lines
    const gridColor = "#1e293b";

    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickSize(-height + margin.top + margin.bottom).tickFormat(() => ""))
      .attr("stroke-opacity", 0.3)
      .attr("color", gridColor);

    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-width + margin.left + margin.right).tickFormat(() => ""))
      .attr("stroke-opacity", 0.3)
      .attr("color", gridColor);

    // High Line
    const highLine = d3.line<any>()
      .x(d => x(d.date) ?? 0)
      .y(d => y(d.high))
      .curve(d3.curveCardinal);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 4)
      .attr("d", highLine);

    // Low Line
    const lowLine = d3.line<any>()
      .x(d => x(d.date) ?? 0)
      .y(d => y(d.low))
      .curve(d3.curveCardinal);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#06b6d4")
      .attr("stroke-width", 4)
      .attr("d", lowLine);

    // Points
    data.forEach(d => {
      svg.append("circle")
        .attr("cx", x(d.date) ?? 0)
        .attr("cy", y(d.high))
        .attr("r", 5)
        .attr("fill", "#0d0d1a")
        .attr("stroke", "#6366f1")
        .attr("stroke-width", 2);

      svg.append("circle")
        .attr("cx", x(d.date) ?? 0)
        .attr("cy", y(d.low))
        .attr("r", 5)
        .attr("fill", "#0d0d1a")
        .attr("stroke", "#06b6d4")
        .attr("stroke-width", 2);
    });

    // Axes
    const textColor = "#475569";
    
    const xAxis = d3.axisBottom(x).tickSize(0).tickPadding(15);
    svg.append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(xAxis)
      .call(g => g.select(".domain").remove())
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("color", textColor);

    const yAxis = d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(10);
    svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(yAxis)
      .call(g => g.select(".domain").remove())
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("color", textColor);
  }
}
