import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

//esto es una pantalla, su html y css estan en estos archivos
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
//es donde se guarda lo que el usuario escribe y el mensaje de error.
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  //son las herramientas que se necesita para trabajar
  //el auth es el que se conecta con el backedn y el router el que cambia de pantalla.
  constructor(private authService: AuthService, private router: Router) {}

  //arma un pauqete con lo que hay en esas cos cajas, username y password, this signiica de esta pantalla.
  onLogin() {
    this.errorMessage = '';
    const credentials = { username: this.username, password: this.password };
    
    //se va para el bakend
    this.authService.login(credentials).subscribe({ // el subscribe significa que se quede esperand una respuesta
      next: (response) => {
        // crea una variable rol que no cambia el valor
        //response.rol = lee el rol que envió el backend en la respietsa del login
        // ||si response .rol viniera vacio usa un texto vacío para evitar que el programa se rompa.
        //Stringasegura que el valor sea tratado como una cadena de texto
        //toUpperCase  = convierte todo  el texto a mayus
        const rol = String(response.role || '').toUpperCase();
        //si la respuesta es buena navega hasta la pantalla que le toca a su rol.
        if(rol === 'OPERADOR') this.router.navigate(['/proveedores']);
        else if (rol === 'FACTURA') this.router.navigate(['/ventas']);
        else this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error('Error en el login', err);
        if(typeof err.error === 'string' && err.error.trim().length > 0){
          this.errorMessage = err.error;
         } else {
          //si es mala la respuesta llena la cajita del mensjae, que el HTML muestra.
        this.errorMessage = 'Usuario o contraseña incorrectos';
        }
      }
    });
  }
}