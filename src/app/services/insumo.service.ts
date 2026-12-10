import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Insumo } from '../models/insumo.model';

@Injectable({
    providedIn: 'root'
})
export class InsumoService {
    private apiUrl = 'http://192.168.1.249:8080/api/insumos';

    constructor(private http: HttpClient){}

    getInsumos(): Observable<Insumo[]>{
        return this.http.get<Insumo[]>(this.apiUrl);
    }
}