import { RNG, SFC32 } from "@pawel-kuznik/predictable";

/**
 *  The generator used when a roll isn't given one. It's seeded randomly, so
 *  pass your own generator to make rolls reproducible.
 */
export const defaultRNG: RNG = new SFC32();
