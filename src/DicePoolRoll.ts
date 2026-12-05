import { RNG } from "@pawel-kuznik/predictable";
import { DiceRoll } from "./DiceRoll";

/**
 *  The result of rolling a dice pool: one roll per dice, in the pool's order.
 *  It's immutable, re-rolling a dice gives a new instance.
 */
export class DicePoolRoll {

    readonly rolls: readonly DiceRoll[];

    constructor(rolls: readonly DiceRoll[]) {
        this.rolls = Object.freeze([...rolls]);
    }

    /**
     *  The number of rolled dice.
     */
    get size(): number { return this.rolls.length; }

    /**
     *  The rolled values, in the pool's order.
     */
    get values(): number[] { return this.rolls.map(roll => roll.value); }

    /**
     *  The sum of all rolled values.
     */
    get total(): number { return this.rolls.reduce((sum, roll) => sum + roll.value, 0); }

    /**
     *  Re-roll the dice at the given position, keeping the other results.
     *
     *  @throws RangeError when there is no dice at the position.
     */
    reroll(index: number, rng?: RNG): DicePoolRoll {
        const roll = this.rolls[index];
        if (!Number.isInteger(index) || roll === undefined) throw new RangeError(`No dice at position ${index}`);

        const rolls = [...this.rolls];
        rolls[index] = roll.reroll(rng);
        return new DicePoolRoll(rolls);
    }
};
