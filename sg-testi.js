/* Sganassone — endings, rivalries and game text (English) */
(function () {
  const SG = window.SG;
  SG.LIVELLI = ['Stroll', 'Easy', 'Normal', 'Tough', 'Hard', 'Brutal', 'Sganassone'];
  SG.FINALI = {
    brace: ['The championship belt weighed four kilos and two hundred grams. Brace put it on the scale twice, then lit the forge.', 'The village bell had been cracked for eleven years. It sounded like a bucket, and weddings made do with a van horn.', 'Gold is too soft for a bell. He added copper, tin and three nights of work.', 'Now it rings at noon and carries all the way to the river. Anyone who has fought him ducks at the first stroke.'],
    sestante: ['On prize night the sea rose three metres. An ocean liner lost its propellers off the lighthouse.', 'Sestante took the tug out without even changing. The cable kept slipping off the winch, so she strapped it down with the championship belt.', 'She brought fourteen hundred people into port, at four knots, against the tide.', 'The belt is still there, tight around the cable. She says no prize has ever been so handy.'],
    ida: ['Nonna Ida looked at the belt, looked at the other five and said: “Sunday. Noon. Don’t be late.”', 'They all came. Brace with his arm in a sling, Zip early, Filo with a beautifully wrapped bottle.', 'Silenzio tried to get up before the second course, pointing at his stomach. He was given more lasagne.', 'The belt is under one leg of the table. It had wobbled for years.'],
    zip: ['Parcel number twelve had been in the bag for three days. The label said only: “To the winner”.', 'Zip opened it on the podium. Inside was the championship belt. They had given it to the fastest courier in town, and she had carried it through every fight.', 'She signed the receipt as sender, courier and recipient.', 'They docked her twelve euros for late delivery. She rode down the whole staircase, laughing.'],
    filo: ['Filo does not wear belts: they spoil the line. He took the championship one apart and got forty-two buttons out of it.', 'Then he made a suit for each of his opponents. He never called them in for a fitting: he had already taken their measurements, in the ring.', 'The suits came by post, folded in tissue paper. They fitted perfectly, bruises included.', 'The last one, a purple jacket, has no label. It is the first he has made for himself in thirty years.'],
    silenzio: ['Eight hundred people, one microphone, the belt hanging from the stand. The host asked him how he felt.', 'Silenzio stepped up to the microphone and took a breath. The whole room stopped coughing.', 'He put a finger to his lips.', 'The audience stayed silent for eleven minutes. Critics call it his finest piece.']
  };
  // last arcade match: everyone has a score to settle
  SG.RIVALI = {
    brace: ['ida', [['ida', 'My gate still squeaks.'], ['brace', 'I’ll come by tomorrow, ma’am.'], ['ida', 'You said that in March.']]],
    sestante: ['zip', [['zip', 'Got a parcel for you. It’s a bit late.'], ['sestante', 'It’s wet.'], ['zip', 'You live on a pier. What did you expect?']]],
    ida: ['filo', [['filo', 'That apron, madam, is a crime.'], ['ida', 'You’re skin and bones. Sit down.'], ['filo', 'I’m afraid I must decline.']]],
    zip: ['brace', [['brace', 'You bent my shop window with that bike.'], ['zip', 'Your window was in the middle of the road.'], ['brace', 'My window is on the first floor.']]],
    filo: ['silenzio', [['silenzio', '(adjusts a tie that isn’t there)'], ['filo', 'The knot is crooked.'], ['silenzio', '(ties it again, offended)']]],
    silenzio: ['sestante', [['sestante', 'If you’ve got something to say, say it now.'], ['silenzio', '(points at the horizon, then opens an umbrella)'], ['sestante', 'Very funny.']]]
  };
})();
