// npx tsx ejercicios/ejercicio-2.ts
export {};

// Puerto
interface Dice {
  roll(): number;
}

// Adaptadores
class RandomDice implements Dice {
  roll() {
    return Math.floor(Math.random() * 6) + 1;
  }
}

class LoadedDice implements Dice {
  roll() {
    return 6;
  }
}

// play recibe el dado (inyección)
function play(player: string, dice: Dice) {
  console.log(`${player} saca un ${dice.roll()}`);
}

play("Ana", new RandomDice());
play("Luis", new LoadedDice());
