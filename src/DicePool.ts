import { RNG } from "@pawel-kuznik/predictable";
import { DiceLike } from "./DiceLike";
import { DicePoolRoll } from "./DicePoolRoll";
import { DiceRoll } from "./DiceRoll";

/**
 *  A collection of dice that are rolled together. Unlike `MultipleDice` the
 *  dice keep their own results, so they can be inspected, counted or
 *  re-rolled one by one.
 */
export class DicePool {

    readonly dice: readonly DiceLike[];

    constructor(dice: readonly DiceLike[] = []) {
        this.dice = Object.freeze([...dice]);
    }

    /**
     *  Create a pool of a number of the same dice.
     */
    static repeat(dice: DiceLike, count: number): DicePool {
        return new DicePool(Array.from({ length: Math.max(0, Math.floor(count)) }, () => dice));
    }

    /**
     *  The number of dice in the pool.
     */
    get size(): number { return this.dice.length; }

    /**
     *  Roll every dice in the pool.
     */
    roll(rng?: RNG): DicePoolRoll {
        return new DicePoolRoll(this.dice.map(dice => DiceRoll.roll(dice, rng)));
    }

    toString(): string {
        return this.dice.map(dice => dice.toString()).join(", ");
    }
};
