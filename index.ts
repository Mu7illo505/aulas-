import promptSync from "prompt-sync";
const prompt = promptSync();

var nota = parseFloat(prompt("Digite a nota do aluno: "));
if(nota>=0 && nota>=10){ //&&=and=e
    //estrutura condicional se 
    if (nota >= 6) {
        console.log("Aprovado");
    }else {
        console.log("Reprovado");
    }
}else{
    console.log("Nota de estar entre 0 e 10");
}
