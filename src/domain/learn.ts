/** A Myth or Fact question: `fact` is true when the statement is true. */
export interface QuizQuestion {
  text: string;
  fact: boolean;
  why: string;
}

/** The quick, fun layer on top of a guide. */
export interface LearnExtras {
  /** the 30-second version: three short lines */
  quick: [string, string, string];
  /** key numbers as tiles */
  facts: { value: string; label: string }[];
  didYouKnow: { fact: string; why: string };
  quiz: QuizQuestion[];
}
