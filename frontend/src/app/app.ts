import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  city = '';
  weatherData: any[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  getWeather() {
    if (!this.city) return;

    this.loading = true;
    this.error = '';
    this.weatherData = [];

    this.http.get<any[]>(`http://localhost:3000/api/weather?city=${this.city}`)
      .subscribe({
        next: (data) => {
          this.weatherData = data;
          this.loading = false;
        },
        error: () => {
          this.error = 'Nepodařilo se načíst data.';
          this.loading = false;
        }
      });
  }
}
