import { AdvantageDice } from "./AdvantageDice";
import { Dice } from "./Dice";
import { DisadvantageDice } from "./DisadvantageDice";
import { ModifiedDice } from "./ModifiedDice";
import { MultipleDice } from "./MultipleDice";
import { DiceNotationError, isDiceNotation, parseDice } from "./parseDice";

describe('parseDice', () => {

    it.each(["d6", "d20", "d100", "2d6", "3d6", "d6+2", "d6-1", "d20A", "d20D"])(
        'should round-trip %s through toString()',
        (notation) => {
            expect(parseDice(notation).toString()).toEqual(notation);
        },
    );

    it('should create the matching dice classes', () => {
        expect(parseDice("d6")).toBeInstanceOf(Dice);
        expect(parseDice("2d6")).toBeInstanceOf(MultipleDice);
        expect(parseDice("d6+2")).toBeInstanceOf(ModifiedDice);
        expect(parseDice("d20A")).toBeInstanceOf(AdvantageDice);
        expect(parseDice("d20D")).toBeInstanceOf(DisadvantageDice);
    });

    it('should read possible values from the parsed dice', () => {
        expect(parseDice("d4").possibleValues()).toEqual([1, 2, 3, 4]);
        expect(parseDice("2d6").possibleValues()).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        expect(parseDice("d4+10").possibleValues()).toEqual([11, 12, 13, 14]);
    });

    it('should treat 1dN as a single die', () => {
        expect(parseDice("1d8")).toBeInstanceOf(Dice);
        expect(parseDice("1d8").toString()).toEqual("d8");
    });

    it('should ignore whitespace and letter case', () => {
        expect(parseDice(" D20 a ").toString()).toEqual("d20A");
        expect(parseDice("d6 + 1").toString()).toEqual("d6+1");
    });

    it.each(["", "6", "d", "d0", "0d6", "2d6+1", "d6*2", "x6"])('should reject %j', (notation) => {
        expect(() => parseDice(notation)).toThrow(DiceNotationError);
        expect(isDiceNotation(notation)).toEqual(false);
    });

    it('should keep the rejected notation on the error', () => {
        expect.assertions(2);
        try {
            parseDice("x6");
        } catch (error) {
            expect(error).toBeInstanceOf(DiceNotationError);
            expect((error as DiceNotationError).notation).toEqual("x6");
        }
    });
});

describe('isDiceNotation', () => {

    it('should accept supported notations', () => {
        expect(isDiceNotation("d6")).toEqual(true);
        expect(isDiceNotation("3d6")).toEqual(true);
        expect(isDiceNotation("d20A")).toEqual(true);
    });
});
