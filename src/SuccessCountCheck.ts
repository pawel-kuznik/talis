import { CheckLike } from "./CheckLike";
import { CheckResult } from "./CheckResult";
import { DicePoolRoll } from "./DicePoolRoll";

/**
 *  A check that judges every dice of a pool roll separately and counts the
 *  results. For example, with `new ThresholdCheck({ threshold: 6 })` it
 *  counts the dice that rolled 6 or more.
 */
export class SuccessCountCheck {

    readonly check: CheckLike;

    /**
     *  @param check    The check applied to each rolled dice.
     */
    constructor(check: CheckLike) {
        this.check = check;
    }

    /**
     *  Judge each dice of the roll and sum up the successes and failures. The
     *  value of the result is the total of the roll.
     */
    determineResult(roll: DicePoolRoll): CheckResult {
        let criticalSuccesses = 0;
        let successes = 0;
        let failures = 0;
        let criticalFailures = 0;

        for (const value of roll.values) {
            const result = this.check.determineResult(value);
            criticalSuccesses += result.criticalSuccesses;
            successes += result.successes;
            failures += result.failure;
            criticalFailures += result.criticalFailure;
        }

        return new CheckResult(roll.total, criticalSuccesses, successes, failures, criticalFailures);
    }
};
