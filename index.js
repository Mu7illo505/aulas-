"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var prompt_sync_1 = require("prompt-sync");
var prompt = (0, prompt_sync_1.default)();
var nota = parseFloat(prompt("Digite a nota do aluno: "));
if (nota >= 0 && nota >= 10) { //&&=and=e
    //estrutura condicional se 
    if (nota >= 6) {
        console.log("Aprovado");
    }
    else {
        console.log("Reprovado");
    }
}
else {
    console.log("Nota inválida");
}
