// npx tsx ejemplo.ts
export {};

// 1. El contrato: "algo que sabe enviar un mensaje"
interface Sender {
  send(to: string, text: string): void;
}

// 2. Dos formas de cumplir el contrato
class EmailSender implements Sender {
  send(to: string, text: string) {
    console.log(`Email para ${to}: ${text}`);
  }
}

class SmsSender implements Sender {
  send(to: string, text: string) {
    console.log(`SMS para ${to}: ${text}`);
  }
}

// 3. welcome ya no elige: recibe el sender por parámetro
function welcome(name: string, sender: Sender) {
  sender.send(name, "¡Bienvenido!");
}

welcome("Ana", new EmailSender());
welcome("Luis", new SmsSender());
