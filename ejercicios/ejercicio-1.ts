// npx tsx ejercicios/ejercicio-1.ts
export {};

interface Sender {
  send(to: string, text: string): void;
}

class EmailSender implements Sender {
  send(to: string, text: string) {
    console.log(`Email para ${to}: ${text}`);
  }
}

class WhatsAppSender implements Sender {
  send(to: string, text: string) {
    console.log(`WhatsApp para ${to}: ${text}`);
  }
}

function welcome(name: string, sender: Sender) {
  sender.send(name, "¡Bienvenido!");
}

welcome("Ana", new EmailSender());
welcome("Marta", new WhatsAppSender()); // welcome no se ha tocado

/*
  Si en SmsSender cambio send por enviar, TypeScript dice:

    Class 'SmsSender' incorrectly implements interface 'Sender'.
    Property 'send' is missing in type 'SmsSender' but required in type 'Sender'.

  Con "implements Sender" la clase promete tener send(to, text). Si lo llamo
  enviar, ya no cumple el contrato. Y welcome llama a sender.send(...), así
  que con enviar fallaría al ejecutarse. TypeScript lo avisa antes.
*/
