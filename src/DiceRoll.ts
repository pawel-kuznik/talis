import { RNG } from "@pawel-kuznik/predictable";
import { DiceLike } from "./DiceLike";

/**
 *  The result of rolling a single dice: the dice and the value it rolled.
 *  It's immutable, a re-roll gives a new instance, so the previous roll
 *  can still be inspected.
 */
export class DiceRoll {

    readonly dice: DiceLike;
    readonly value: number;

    constructor(dice: DiceLike, value: number) {
        this.dice = dice;
        this.value = value;
    }

    /**
     *  Roll a dice and keep the result.
     */
    static roll(dice: DiceLike, rng?: RNG): DiceRoll {
        return new DiceRoll(dice, dice.roll(rng));
    }

    /**
     *  Roll the same dice again.
     */
    reroll(rng?: RNG): DiceRoll {
        return DiceRoll.roll(this.dice, rng);
    }

    toString(): string {
        return `${this.dice.toString()}: ${this.value}`;
    }
};
