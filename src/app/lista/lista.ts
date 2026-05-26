import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lista',
  templateUrl: './lista.html',
  styleUrl: './lista.css'
})
export class Lista implements OnInit {

  pokemons: any[] = [];

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    let pokes = ["empoleon", "staraptor", "luxray", "palkia", "umbreon", "espeon"];

    pokes.forEach(nombre => {
      fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
        .then(response => response.json())
        .then(poke => {
          this.pokemons.push(poke);
          this.cdr.detectChanges();
        })
        .catch(error => console.log("Error con " + nombre));
    });
  }

  irADetalle(nombre: string) {
    this.router.navigate(['/detalle', nombre]);
  }

  getTipo(poke: any) {
    return poke['types'][0]['type']['name'];
  }

}