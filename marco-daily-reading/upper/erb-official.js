(() => {
  const sourceUrl = 'https://cdn.erblearn.org/www/20210712_ERB_ISEE_What_to_Expect_Guide_Upper-Level.pdf';
  function passage(page, title, paragraphs) {
    const lines = paragraphs.flatMap((sentences, paragraphIndex) => sentences.map((text, index) => ({
      number: null,
      text,
      breakBefore: paragraphIndex > 0 && index === 0
    })));
    return {page, title, lines, previousLines: []};
  }

  const passages = {
    1: passage(91, 'An experiment with caddis larvae', [
      [
        'As a child, I spent many afternoons looking for pond animals and bringing minute specimens home in jars.',
        'A jar might hold any number of these creatures, which were easy to miss if you did not look closely.',
        'Among my finds were caddis larvae, which cover their protective cases with whatever is nearby.',
        'The ones I caught in a murky pool had made drab coatings out of scraps of old plants.'
      ], [
        'A friend explained what would happen if I took a larva out of its case and set it in fresh water with some new building material.',
        'It would build a replacement and use the material I had provided.',
        'I tried this with four larvae and scattered little shells in the bottom of the jar.',
        'When I came back, their fresh cases were covered in elaborate patterns of shell.'
      ], [
        'I began moving the larvae between containers, each stocked with something different.',
        'By putting fragments of blue glass, red brick, and pale shell in separate jars and moving the larvae in stages, I got cases with bands of color.',
        'I was immensely proud when I showed my friends what I had managed to make the larvae build.',
        'When the insects finally emerged and flew off, I imagined they were glad to be done rebuilding.'
      ]
    ]),
    2: passage(93, 'Totem poles of the Northwest Coast', [
      [
        'Several Indigenous nations along the Northwest Coast, including in Alaska, developed their own styles of carving tall wooden poles.',
        'A pole could tell a story about a particular family, and no two were quite alike.',
        'Before starting a design, a carver learned from an elder which ancestors and symbols mattered to the family.',
        'The carver then cut away large pieces of wood and used curved blades for the finer details.',
        'Whether figures were painted, and how, varied with local practice.'
      ], [
        'In the nineteenth century the biggest poles rose roughly sixty feet.',
        'Getting a pole upright could take hundreds of people pulling on ropes.'
      ], [
        'Over the years, poles were taken down and sold or even burned as fuel, and few people still practiced the craft.',
        'In the 1950s, a museum at the University of British Columbia hired some of the remaining carvers to make copies of deteriorating Kwakiutl poles.',
        'The commission gave the tradition a chance to survive at a time when it was close to disappearing.'
      ]
    ]),
    3: passage(95, 'How much education will future jobs require?', [
      [
        'Writing in 1991, the author notices how often newspaper editorials predict that schools will fail to prepare workers for the next generation of jobs.',
        'These self-appointed pundits forecast a world full of automated equipment, lasers, and robots.',
        'They maintain that many more people will therefore need college or specialized training.'
      ], [
        'Two research groups paint a less alarming picture.',
        'A study from the mid-1980s expected about one in five new positions to be open to people without a high school diploma, and about one in four to need a college degree.',
        'At the time, about seventeen percent of students left high school early, while about twenty-six percent went on to finish a bachelor’s degree.',
        'Another study forecast that roughly a third of new jobs would require a college degree and that the rest would require less schooling.'
      ], [
        'Why might the newspaper commentators disagree with the researchers?',
        'One reason is that a job category can grow rapidly and still contain very few positions.',
        'Jobs needing advanced degrees might be among the fastest growing, yet could make up only about five percent of the workforce.'
      ]
    ]),
    4: passage(97, 'The medieval European home', [
      [
        'A historian of late medieval Europe remarked on how much people appreciated comforts that were rarely available to them.',
        'A warm bed, a fire, or a good coat could be an occasion for real pleasure, in a way a modern reader might struggle to imagine.',
        'Medieval audiences enjoyed rich ornament and spectacle, even in works that later viewers might value for their simple beauty.',
        'The street processions and religious festivities were bright interludes in lives otherwise marked by cold, poverty, and hard labor.'
      ], [
        'Most poor people lived in cramped shelters and had little property or access to water.',
        'Sometimes there was space at home only for infants.',
        'Older children often left their parents to work as servants or learn a trade, leaving families little opportunity to live together.'
      ], [
        'Many residents of walled towns had a different experience from people in the feudal countryside.',
        'Comparable names for these townspeople appeared in French, German, Italian, and English.',
        'Merchants and tradespeople in many of these towns elected councils and owed their allegiance directly to the king.',
        'Unlike a noble’s fortress, a monk’s quarters, or a poor family’s shelter, the typical town dwelling is a useful starting point for a study of the domestic home.'
      ]
    ]),
    5: passage(99, 'Frank Lloyd Wright meets Robie Lamp', [
      [
        'Frank Lloyd Wright remembers coming home full of confidence after a summer learning to work on his uncle’s farm.',
        'His confidence ebbed on the first day at a new school, where he did not yet know anyone.',
        'He found a group of boys on the playground gathered around a pile of leaves.',
        'A redheaded boy named Robie Lamp fought free of the leaves the others had heaped on top of him.'
      ], [
        'Wright admired the way Robie stood up to the boys, and the two became friends.',
        'They worked on kites, sleds, and a boat for traveling over ice, and tried setting type on a little press in a basement.',
        'When neighborhood boy Charlie Doyon asked to take part, the friends agreed on one condition.',
        'Charlie would need to inveigle his father into giving him two hundred dollars.',
        'The boys used the money to buy a larger press and additional type, and then started a printing and publishing venture together.',
        'The relationship that began in childhood continued after they grew up.'
      ]
    ])
  };

  function question(number, skill, passageNumber, answer, prompt, choices, clue, explanation) {
    return {
      number, skill, passage: passageNumber, page: passages[passageNumber].page + 1,
      answer, prompt, choices, clue, explanation
    };
  }

  const questions = [
    question(2, 'vocabulary', 1, 'C', 'What does “minute” tell us about the specimens?', [
      'They appear at just the right moment.', 'They are easily frightened.',
      'They are extremely small.', 'They keep moving without tiring.'
    ], [0, 1], 'You had to look closely to spot the creatures, and several could fit in a jar. Those details point to their small size.'),
    question(5, 'inference', 1, 'B', 'How does the narrator jokingly imagine the insects felt about the project?', [
      'All that building gave them more energy.', 'They were probably tired of being experimented on.',
      'They enjoyed having someone fuss over them.', 'They wondered why anyone found them interesting.'
    ], [10, 11], 'The narrator was proud of the cases but imagined the insects were relieved when their building work ended.'),
    question(6, 'inference', 1, 'B', 'Which event most directly gave the narrator the idea for the experiment?', [
      'Reading a description of life in a pond', 'Hearing a friend explain how a larva rebuilds its case',
      'Running into a well-known naturalist', 'Starting a hobby of keeping animals collected in streams'
    ], [4, 6], 'The friend describes a procedure, and the narrator immediately tries it with four larvae.'),
    question(8, 'inference', 2, 'A', 'What does the passage imply about pole carving before the museum stepped in?', [
      'It had fallen out of widespread practice over time.', 'Carvers could never earn a living from it.',
      'Local communities looked down on it.', 'A shortage of tall cedars brought it to a halt.'
    ], [7, 8], 'Existing poles were disappearing, and the museum could hire only from the few people who were still carving.'),
    question(11, 'inference', 2, 'D', 'Which outcome does the author appear to value most?', [
      'Each pole could carry its own story.', 'Some projects took more than a year to finish.',
      'Some carvers left their poles unpainted.', 'An important Northwest Coast artistic tradition survived.'
    ], [8, 9], 'The ending stresses that the museum project kept the entire tradition alive.'),
    question(14, 'vocabulary', 3, 'B', 'What does “pundits” refer to in the opening paragraph?', [
      'People who teach for a living', 'People presented as knowledgeable commentators',
      'People who reject every new proposal', 'People hired to operate equipment'
    ], [0, 2], 'The people making predictions are editorial commentators who present themselves as authorities on future jobs.'),
    question(20, 'inference', 4, 'D', 'What made pageants and festivals particularly appealing to poor medieval audiences?', [
      'People did not have to pay to attend.', 'The celebrations were important to their religious beliefs.',
      'People were eager for any excuse to hold a celebration.', 'The spectacle offered a break from the hardships of ordinary life.'
    ], [2, 3], 'The paragraph places colorful festivities alongside the cold, poverty, and labor of everyday life.'),
    question(21, 'inference', 4, 'D', 'Why might present-day readers find the intensity of medieval people’s pleasure in simple comforts hard to understand?', [
      'They seldom enjoy things in company.', 'They have access to too few records from the time.',
      'Their daily schedules have too little free time.', 'They encounter those comforts often enough to take them for granted.'
    ], [0, 1], 'The comforts were uncommon in the past, so having them meant more than it would to someone who enjoys them regularly.'),
    question(27, 'inference', 5, 'D', 'Why did Wright and Lamp most likely ask Charlie to bring money before allowing him to join them?', [
      'They hoped to make money before the business even opened.', 'They wanted to stop Charlie from setting up as a competitor.',
      'They were trying to measure how serious Charlie was about joining.', 'They expected the venture to benefit from better printing equipment.'
    ], [6, 8], 'The condition was followed by a specific purchase, a larger press with more type for the new business.'),
    question(30, 'vocabulary', 5, 'A', 'What does “inveigle” imply that Charlie needed to do?', [
      'Persuade his father to give him the money', 'Talk his father out of buying the press',
      'Pay his father for some equipment', 'Give back a sum his father had loaned him'
    ], [6, 8], 'Charlie needed to get the money from his father, and the next sentence shows what the boys used it for.')
  ];

  window.erbOfficialPractice = {number: 10, label: 'ERB Official', sourceUrl, passages, questions};
})();
