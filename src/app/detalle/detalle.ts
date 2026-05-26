import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.html',
  styleUrl: './detalle.css'
})
export class Detalle implements OnInit {

  poke: any = null;
  descripcion: string = '';
  tipos: string = '';
  evoluciones: any[] = [];
  galeriaImagenes: string[] = [];

  galeria: any = {
    "empoleon":  ["imagenes/empoleon1.jpg",  "imagenes/empoleon2.jpg"],
    "staraptor": ["imagenes/staraptor1.jpg", "imagenes/staraptor2.jpg"],
    "luxray":    ["imagenes/luxray1.jpg",    "imagenes/luxray2.jpg"],
    "palkia":    ["imagenes/palkia1.jpg",    "imagenes/palkia2.jpg"],
    "umbreon":   ["imagenes/umbreon1.jpg",   "imagenes/umbreon2.jpg"],
    "espeon":    ["imagenes/espeon1.jpg",    "imagenes/espeon2.jpg"],
    "eevee":     ["imagenes/eevee1.jpg",     "imagenes/eevee2.jpg"],
    "piplup":    ["imagenes/piplup1.jpg",    "imagenes/piplup2.jpg"],
    "prinplup":  ["imagenes/prinplup1.jpg",  "imagenes/prinplup2.jpg"],
    "starly":    ["imagenes/starly1.jpg",    "imagenes/starly2.jpg"],
    "staravia":  ["imagenes/staravia1.jpg",  "imagenes/staravia2.jpg"],
    "shinx":     ["imagenes/shinx1.jpg",     "imagenes/shinx2.jpg"],
    "luxio":     ["imagenes/luxio1.jpg",     "imagenes/luxio2.jpg"],
  };

  eeveelutions: any = {
    "umbreon": ["eevee", "umbreon"],
    "espeon":  ["eevee", "espeon"],
    "eevee":   ["eevee", "umbreon", "espeon"]
  };

  constructor(private route: ActivatedRoute, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      let nombre = params.get('nombre');

      // resetear todo antes de cargar el nuevo poke
      this.poke = null;
      this.evoluciones = [];
      this.galeriaImagenes = [];
      this.descripcion = '';
      this.tipos = '';
      this.cdr.detectChanges();

      fetch('https://pokeapi.co/api/v2/pokemon/' + nombre)
        .then(r => r.json())
        .then(poke => {
          this.poke = poke;
          this.tipos = poke['types'].map((t: any) => t['type']['name']).join(', ');
          this.galeriaImagenes = this.galeria[poke['name']] || [];
          this.cdr.detectChanges();

          fetch(poke['species']['url'])
            .then(r => r.json())
            .then(species => {
              let descObj = species['flavor_text_entries'].find((e: any) => e['language']['name'] === 'en');
              this.descripcion = descObj ? descObj['flavor_text'].replace(/\f|\n/g, ' ') : 'Sin descripcion.';
              this.cdr.detectChanges();

              if (this.eeveelutions[poke['name']]) {
                this.cargarEvolucionesManual(poke['name']);
              } else {
                fetch(species['evolution_chain']['url'])
                  .then(r => r.json())
                  .then(evoData => this.construirEvo(evoData['chain']));
              }
            });
        });
    });
  }

  getTipo() {
    return this.poke ? this.poke['types'][0]['type']['name'] : '';
  }

  cargarEvolucionesManual(nombre: string) {
    this.eeveelutions[nombre].forEach((evo: string) => {
      fetch('https://pokeapi.co/api/v2/pokemon/' + evo)
        .then(r => r.json())
        .then(poke => {
          this.evoluciones.push(poke);
          this.cdr.detectChanges();
        });
    });
  }

  construirEvo(chain: any) {
    fetch('https://pokeapi.co/api/v2/pokemon/' + chain['species']['name'])
      .then(r => r.json())
      .then(poke => {
        this.evoluciones.push(poke);
        this.cdr.detectChanges();
        if (chain['evolves_to'].length > 0) {
          chain['evolves_to'].forEach((evo: any) => { this.construirEvo(evo); });
        }
      });
  }

  reproducirSonido() {
    let audio = new Audio('https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/' + this.poke['id'] + '.ogg');
    audio.volume = 0.2;
    audio.play();
  }

  regresar() {
    this.router.navigate(['/']);
  }

  irADetalle(nombre: string) {
    this.router.navigate(['/detalle', nombre]);
  }
}