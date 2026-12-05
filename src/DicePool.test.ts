import { SFC32 } from "@pawel-kuznik/predictable";
import { Dice } from "./Dice";
import { DicePool } from "./DicePool";
import { DicePoolRoll } from "./DicePoolRoll";
import { DiceRoll } from "./DiceRoll";
import { MultipleDice } from "./MultipleDice";
import { ScriptedRNG } from "./testUtils/ScriptedRNG";

describe('DiceRoll', () => {

    it('should keep the dice and the rolled value', () => {
        const d20 = new Dice(20);
        const roll = DiceRoll.roll(d20, new ScriptedRNG([17]));
        expect(roll.dice).toBe(d20);
        expect(roll.value).toEqual(17);
        expect(roll.toString()).toEqual("d20: 17");
    });

    it('should re-roll into a new roll of the same dice', () => {
        const first = DiceRoll.roll(new Dice(20), new ScriptedRNG([3]));
        const second = first.reroll(new ScriptedRNG([19]));
        expect(second.value).toEqual(19);
        expect(second.dice).toBe(first.dice);
        expect(first.value).toEqual(3);
    });
});

describe('DicePool', () => {

    it('should roll every dice in order', () => {
        const pool = new DicePool([new Dice(12), new Dice(6), new Dice(6)]);
        const roll = pool.roll(new ScriptedRNG([9, 2, 6]));
        expect(roll.size).toEqual(3);
        expect(roll.values).toEqual([9, 2, 6]);
        expect(roll.total).toEqual(17);
        expect(roll.rolls.map(r => r.dice)).toEqual([...pool.dice]);
    });

    it('should create a pool of the same dice', () => {
        const pool = DicePool.repeat(new Dice(6), 3);
        expect(pool.size).toEqual(3);
        expect(pool.toString()).toEqual("d6, d6, d6");
        expect(DicePool.repeat(new Dice(6), 0).size).toEqual(0);
    });

    it('should accept any dice like', () => {
        const pool = new DicePool([new MultipleDice(new Dice(6), 2), new Dice(4)]);
        expect(pool.roll(new ScriptedRNG([3, 4, 2])).values).toEqual([7, 2]);
    });

    it('should roll an empty pool', () => {
        const roll = new DicePool().roll();
        expect(roll.values).toEqual([]);
        expect(roll.total).toEqual(0);
    });

    it('should make rolls reproducible', () => {
        const pool = DicePool.repeat(new Dice(6), 5);
        expect(pool.roll(new SFC32(7)).values).toEqual(pool.roll(new SFC32(7)).values);
    });

    it('should not be changed by changing the passed array', () => {
        const dice = [new Dice(6)];
        const pool = new DicePool(dice);
        dice.push(new Dice(8));
        expect(pool.size).toEqual(1);
    });
});

describe('DicePoolRoll', () => {

    it('should re-roll one dice and keep the others', () => {
        const roll = DicePool.repeat(new Dice(6), 3).roll(new ScriptedRNG([1, 4, 2]));
        const rerolled = roll.reroll(2, new ScriptedRNG([6]));
        expect(rerolled.values).toEqual([1, 4, 6]);
        expect(rerolled.rolls[0]).toBe(roll.rolls[0]);
        expect(roll.values).toEqual([1, 4, 2]);
    });

    it.each([-1, 3, 1.5])('should reject re-rolling position %d', (index) => {
        const roll = DicePool.repeat(new Dice(6), 3).roll();
        expect(() => roll.reroll(index)).toThrow(RangeError);
    });

    it('should not be changed by changing the passed array', () => {
        const rolls = [new DiceRoll(new Dice(6), 3)];
        const roll = new DicePoolRoll(rolls);
        rolls.push(new DiceRoll(new Dice(6), 5));
        expect(roll.values).toEqual([3]);
    });
});
