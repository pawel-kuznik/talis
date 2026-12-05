import { AdvantageDice } from "./AdvantageDice";
import { Dice } from "./Dice";
import { DiceLike } from "./DiceLike";
import { DisadvantageDice } from "./DisadvantageDice";
import { ModifiedDice } from "./ModifiedDice";
import { MultipleDice } from "./MultipleDice";

/**
 *  Thrown when a string can't be turned into a dice.
 */
export class DiceNotationError extends Error {

    readonly notation: string;

    constructor(notation: string) {
        super(`Unsupported dice notation: "${notation}"`);
        this.name = "DiceNotationError";
        this.notation = notation;
    }
};

const MULTIPLE = /^(\d+)d(\d+)$/i;
const SINGLE = /^d(\d+)(A|D|[+-]\d+)?$/i;

/**
 *  Parse dice notation into a dice. The supported notations are the ones
 *  the dice produce with `toString()`, so the two round-trip:
 *
 *  - `d6`    a single die (`Dice`)
 *  - `3d6`   a sum of dice (`MultipleDice`), `1d6` is the same as `d6`
 *  - `d6+2`  a die with a modifier (`ModifiedDice`), also `d6-1`
 *  - `d20A`  roll twice, keep higher (`AdvantageDice`)
 *  - `d20D`  roll twice, keep lower (`DisadvantageDice`)
 *
 *  Whitespace and letter case are ignored. Throws `DiceNotationError` when
 *  the notation isn't supported.
 */
export function parseDice(notation: string): DiceLike {
    const text = notation.replace(/\s+/g, "");

    const multiple = MULTIPLE.exec(text);
    if (multiple) {
        const count = Number(multiple[1]);
        const sides = Number(multiple[2]);
        if (count < 1 || sides < 1) throw new DiceNotationError(notation);
        return count === 1 ? new Dice(sides) : new MultipleDice(new Dice(sides), count);
    }

    const single = SINGLE.exec(text);
    if (single) {
        const sides = Number(single[1]);
        if (sides < 1) throw new DiceNotationError(notation);
        const dice = new Dice(sides);
        const suffix = single[2];

        if (suffix === undefined) return dice;
        if (suffix.toUpperCase() === "A") return new AdvantageDice(dice);
        if (suffix.toUpperCase() === "D") return new DisadvantageDice(dice);
        return new ModifiedDice(dice, Number(suffix));
    }

    throw new DiceNotationError(notation);
}

/**
 *  Check if a string is a dice notation that `parseDice()` understands.
 */
export function isDiceNotation(notation: string): boolean {
    try {
        parseDice(notation);
        return true;
    } catch {
        return false;
    }
}
