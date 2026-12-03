import type { ConditionId } from '@/domain/conditions';
import type { QuizQuestion } from '@/domain/learn';

/** The quick-read layer for the condition guides: the 30-second version and a short quiz. */
export const CONDITION_LEARN: Record<ConditionId, { quick: [string, string, string]; quiz: QuizQuestion[] }> = {
  endometriosis: {
    quick: [
      'Tissue like the womb lining grows outside the womb, often in the pelvis.',
      'It can cause very painful or heavy periods, and pain at other times.',
      'It’s common, it’s real, and there is treatment and support.',
    ],
    quiz: [
      { text: 'Very painful periods are just something you have to put up with.', fact: false, why: 'Period pain that stops you doing normal things is worth checking with a doctor. You deserve to be listened to.' },
      { text: 'Endometriosis can take years to diagnose.', fact: true, why: 'Its signs overlap with other conditions, so diagnosis often takes years. Keeping a record of your symptoms can help.' },
      { text: 'Only older women get endometriosis.', fact: false, why: 'It can start in the teenage years, from the first periods onwards.' },
    ],
  },
  pcos: {
    quick: [
      'PCOS affects how your ovaries work and how your hormones balance.',
      'Common signs are irregular periods, extra hair growth and acne.',
      'It’s one of the most common hormone conditions, and it can be managed.',
    ],
    quiz: [
      { text: 'PCOS always means you have cysts on your ovaries.', fact: false, why: 'Despite the name, many women with PCOS don’t have cysts. The “cysts” are usually small follicles.' },
      { text: 'PCOS is one of the most common hormone conditions in women.', fact: true, why: 'It affects roughly 1 in 10 women of reproductive age worldwide.' },
      { text: 'If you have PCOS, you can never get pregnant.', fact: false, why: 'Many women with PCOS do get pregnant, sometimes with help from treatment. A doctor can talk you through options.' },
    ],
  },
};
