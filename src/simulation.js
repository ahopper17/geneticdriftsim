// Wright-Fisher model of genetic drift.
//
// We model a single bi-allelic locus in a population of N gene copies.
// (Think: N chromosomes in the gene pool, each carrying one of two
// alleles, call them "A" and "a".)
//
// Each generation, the next generation is built by sampling N copies
// WITH replacement from the current generation. That's it. No selection,
// no mutation, no migration -- just random sampling.
//
// The consequence: allele frequencies drift up and down by chance.
// Eventually one allele "fixes" (reaches frequency 1) and the other
// is lost forever. Smaller populations drift faster.

/**
 * Draw a sample from a Binomial(n, p) distribution by summing n
 * independent Bernoulli(p) trials.
 *
 * This is the slow-but-transparent way to sample a binomial. For the
 * population sizes we care about here (a few hundred to a few thousand)
 * it's perfectly fast and you can see exactly what it's doing: flip
 * n biased coins, count how many come up heads.
 */
export function sampleBinomial(n, p) {
  let count = 0;
  for (let i = 0; i < n; i++) {
    if (Math.random() < p) count++;
  }
  return count;
}

/**
 * Advance one generation of Wright-Fisher drift.
 *
 * Given the current frequency p of allele A in a population of N gene
 * copies, return the frequency of A in the next generation.
 *
 * Math: the count of A alleles next generation is Binomial(N, p),
 * then we divide by N to get a frequency between 0 and 1.
 */
export function nextGeneration(p, N) {
  const aCount = sampleBinomial(N, p);
  return aCount / N;
}
