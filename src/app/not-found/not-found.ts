import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterModule], // Enables routerLink usage in the template
  templateUrl: './not-found.html',
  styleUrls: ['./not-found.css']
})
// Displays a user-friendly 404 "Page Not Found" screen
export class NotFound {}
