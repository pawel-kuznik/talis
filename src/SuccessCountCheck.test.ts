import { Dice } from "./Dice";
import { DicePool } from "./DicePool";
import { SuccessCountCheck } from "./SuccessCountCheck";
import { ThresholdCheck } from "./ThresholdCheck";
import { ScriptedRNG } from "./testUtils/ScriptedRNG";

describe('SuccessCountCheck', () => {

    const pool = DicePool.repeat(new Dice(6), 4);

    it('should count the dice that pass the check', () => {
        const check = new SuccessCountCheck(new ThresholdCheck({ threshold: 6 }));
        const result = check.determineResult(pool.roll(new ScriptedRNG([6, 3, 6, 5])));
        expect(result.successes).toEqual(2);
        expect(result.failure).toEqual(2);
        expect(result.value).toEqual(20);
    });

    it('should count with a different threshold', () => {
        const check = new SuccessCountCheck(new ThresholdCheck({ threshold: 5 }));
        expect(check.determineResult(pool.roll(new ScriptedRNG([6, 3, 6, 5]))).successes).toEqual(3);
    });

    it('should count critical results separately', () => {
        const check = new SuccessCountCheck(new ThresholdCheck({ threshold: 5, criticalSuccesses: [6], criticalFailures: [1] }));
        const result = check.determineResult(pool.roll(new ScriptedRNG([6, 1, 5, 3])));
        expect(result.criticalSuccesses).toEqual(1);
        expect(result.successes).toEqual(1);
        expect(result.failure).toEqual(1);
        expect(result.criticalFailure).toEqual(1);
    });

    it('should count again after a re-roll', () => {
        const check = new SuccessCountCheck(new ThresholdCheck({ threshold: 6 }));
        const roll = pool.roll(new ScriptedRNG([6, 3, 2, 5]));
        expect(check.determineResult(roll).successes).toEqual(1);
        expect(check.determineResult(roll.reroll(1, new ScriptedRNG([6]))).successes).toEqual(2);
    });

    it('should count nothing in an empty roll', () => {
        const check = new SuccessCountCheck(new ThresholdCheck({ threshold: 6 }));
        const result = check.determineResult(new DicePool().roll());
        expect(result.successes).toEqual(0);
        expect(result.value).toEqual(0);
    });
});
