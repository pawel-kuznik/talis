import { SFC32 } from "@pawel-kuznik/predictable";
import { AdvantageDice } from "./AdvantageDice";
import { Dice } from "./Dice";
import { DiceLike } from "./DiceLike";
import { DisadvantageDice } from "./DisadvantageDice";
import { ModifiedDice } from "./ModifiedDice";
import { MultipleDice } from "./MultipleDice";
import { RollSuite } from "./RollSuite";
import { ThresholdCheck } from "./ThresholdCheck";
import { ScriptedRNG } from "./testUtils/ScriptedRNG";

const rollMany = (dice: DiceLike, seed: number) => {
    const rng = new SFC32(seed);
    return Array.from({ length: 20 }, () => dice.roll(rng));
};

describe('rolling with a random number generator', () => {

    it.each<[string, DiceLike]>([
        ["Dice", new Dice(20)],
        ["MultipleDice", new MultipleDice(new Dice(6), 3)],
        ["ModifiedDice", new ModifiedDice(6, 2)],
        ["AdvantageDice", new AdvantageDice(new Dice(20))],
        ["DisadvantageDice", new DisadvantageDice(new Dice(20))],
    ])('should make %s rolls reproducible', (_, dice) => {
        expect(rollMany(dice, 42)).toEqual(rollMany(dice, 42));
        expect(rollMany(dice, 42)).not.toEqual(rollMany(dice, 43));
    });

    it('should take dice values from the generator', () => {
        expect(new Dice(6).roll(new ScriptedRNG([4]))).toEqual(4);
        expect(new MultipleDice(new Dice(6), 3).roll(new ScriptedRNG([1, 5, 6]))).toEqual(12);
        expect(new ModifiedDice(6, -1).roll(new ScriptedRNG([3]))).toEqual(2);
        expect(new AdvantageDice(new Dice(20)).roll(new ScriptedRNG([7, 15]))).toEqual(15);
        expect(new DisadvantageDice(new Dice(20)).roll(new ScriptedRNG([7, 15]))).toEqual(7);
    });

    it('should still roll without a generator', () => {
        const value = new Dice(6).roll();
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(6);
    });

    it('should pass the generator through a check', () => {
        const check = new ThresholdCheck({ threshold: 4 });
        expect(check.roll(new Dice(6), new ScriptedRNG([4])).successes).toEqual(1);
        expect(check.roll(new Dice(6), new ScriptedRNG([3])).failure).toEqual(1);
    });

    it('should pass the generator through a roll suite', () => {
        const suite = new RollSuite(new Dice(6));
        const result = suite.run(4, new ScriptedRNG([1, 6, 6, 3]));
        expect(result.getOccurences(6)).toEqual(2);
        expect(result.getOccurences(2)).toEqual(0);
    });
});
