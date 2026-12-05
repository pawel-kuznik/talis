import { BaseRNG } from "@pawel-kuznik/predictable";

/**
 *  A generator for tests that returns the given values in order, so a test
 *  can decide what each roll is. It throws when a value doesn't fit the
 *  requested range or when it runs out of values.
 */
export class ScriptedRNG extends BaseRNG {

    private _values: number[];

    constructor(values: number[]) {
        super();
        this._values = [...values];
    }

    next(start: number, end: number): number;
    next(): number;
    next(start?: number, end?: number): number {
        const value = this._values.shift();
        if (value === undefined) throw new Error("ScriptedRNG ran out of values");
        if (start !== undefined && end !== undefined && (value < start || value > end)) {
            throw new Error(`Scripted value ${value} is outside [${start}, ${end}]`);
        }
        return value;
    }

    random(): number {
        throw new Error("ScriptedRNG doesn't support random()");
    }
};
