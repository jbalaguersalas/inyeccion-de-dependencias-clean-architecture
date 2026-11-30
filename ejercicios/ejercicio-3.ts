// npx tsx ejercicios/ejercicio-3.ts
export {};

interface Greeting {
  hello(name: string): string;
}

class SpanishGreeting implements Greeting {
  hello(name: string) {
    return `Hola, ${name}`;
  }
}

class EnglishGreeting implements Greeting {
  hello(name: string) {
    return `Hello, ${name}`;
  }
}

function greet(name: string, greeting: Greeting) {
  console.log(greeting.hello(name));
}

greet("Ana", new SpanishGreeting());
greet("John", new EnglishGreeting());
