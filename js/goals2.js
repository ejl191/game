'use strict';
/* What to do next in chapter two, and what Bilge says about it. */
{
const S = window.SG;
S.goal2 = () => {
  const f = S.is, has = S.has, G = (id, text, ...hints) => ({ id, text, hints });
  if (!f('drained')) return G('c2drain', 'The deck is filling with rain. Find it a way out.', 'There’s a hole for it. There’s always been a hole for it. Somebody painted it shut.', 'The scupper, at the edge of the deck. It wants something with a good clean edge.', 'The cut pin, in your satchel. It’s the only thing you’ve got. I don’t know why you’re asking me.');
  if (!f('sat')) return G('c2sit', 'Find out what this Captain Dunnock wants.', 'She’s been told what to do for forty years. Try not telling her.', 'Ask her what she’s been doing all this time. Then ask her if she’d like to stop.');
  if (!f('q2')) return G('c2off', 'Go ashore, and find out where the Shearwater went.', 'The gangplank. It’s at the end with the city on it.');
  if (!f('where')) return G('c2where', 'Find out where the Shearwater went.', 'He came along these steps with that rack on his back. Ask somebody who notices people.', 'Dilly. She’s behind the counter, setting fire to things.');
  if (f('joke')) return G('c2cap', 'Find the other Tove before the water moves.', 'Somebody’s calling you, down in the water. I’d answer.');
  if (f('incount')) {
    if (!f('short')) { const n = ['log', 'biscuit', 'drawing', 'laugh'].filter(i => f('w_' + i)).length; return G('c2put' + n, 'Prove to Mr Penny that there is somebody down here. On the scale: ' + n + ' of 4.', 'You brought four things all this way. Put them on the empty pan.', 'For each one, don’t tell him it’s *good*. Tell him why nobody above could have done it first.', 'Sitting down. An eel with a face. A spare leg. And a woman with nobody left to copy.'); }
    if (!f('balanced')) return G('c2short', 'The scale is still short by one small thing.', 'You’ve put on one of everybody’s. Who’s left in the room?', 'Not me, thank you. *Him*. He’s done one thing nobody told him to. He left it on the quay.', 'The empty reel. “Kind to engines.” Put it on the scale.');
    return G('c2pin', 'Let the great drum out, one tooth at a time.', 'There’s a brake beside the drum, with a hole in it. Something half an inch across.', 'You’ve been carrying it since breakfast. The cut pin.');
  }
  if (f('indeep')) {
    if (!f('farlit')) return G('c2light', 'Get past the herring to the Counting House.', 'Herring go to a light. There’s one light. You see the difficulty.', 'There’s another lamp back along the street, and it’s dead. Mr Teague gave you something for that.', 'Use the lantern on the dead lamp.');
    if (!(S.val('gas') < 0)) return G('c2gas', 'Get the herring away from the Counting House.', 'They’ve shared themselves out, half and half. Make one half of it less attractive.', 'The stopcock, between the lamps. And do remember which side of the water you’re on.', 'The plate says right for the Counting House. So, turn it left.');
    return G('c2in', 'Go in to the Counting House.', 'The door’s behind where all the fish were.');
  }
  /* getting ready for the bottom: whatever is missing, nearest first */
  const n = S.firsts(), own = ' Things of their own: ' + n + ' of 4.';
  if (!f('bridge')) return f('onroofs') ? (!f('creep') ? G('c2hand', 'Get across the roofs to the Hobdays.', 'That’s a very long clock hand. If it were a quarter past, it’d be a bridge.', 'Turn it. Go on.') : !f('wrenhold') ? G('c2creep', 'Make the clock hand stay at a quarter past.', 'Something’s pulling it back. It’s on the end of a line, over the edge of the roof.', 'You can’t hold the hand and reach the weight. You’ve got two hands and they’re both yours. Ask somebody heavy.', 'Ask Wren to hold it. Then unhook the weight.') : G('c2wt', 'Unhook the weight while Wren holds the clock.', 'The fat thing on the string. Quickly. She’s only eight.')) : G('c2up', 'Find a way down to the Counting House, and something to show him.' + own, 'You want something heavy, something round, and somebody with good lungs. You might start by going *up*.', 'The fallen tower, at the end of the quay. It makes a perfectly good staircase.');
  if (!has('bowl')) return G('c2bowl', 'Find something round to keep your head in.' + own, 'Somebody down here blows glass. She’ll want you to do the blowing.', 'The glassworks. Ask Agnes. A breath, and a turn. A breath, and a turn.', 'Blow, turn, blow, turn, blow, turn. Then stop.');
  if (!f('hosed')) return has('hose') ? G('c2hose', 'Join the hose to something that breathes.' + own, 'What have the Hobdays got that goes in and out all evening?', 'Use the hose on the harmonium.') : G('c2hose0', 'Find something long enough to breathe through.' + own, 'You’ve worked on a boat for six years. What do you wash the deck with?', 'It’s hanging up on the Patient Margaret, by the engine.');
  if (!f('plays')) return G('c2play', 'Get Mrs Hobday to play.' + own, 'She’s afraid it’ll come out wrong.', 'So tell her to play it wrong. That’s one thing the other one’s never done.');
  if (!f('wantsing')) return G('c2want', 'Ask Mrs Hobday to keep playing while you’re below.' + own, 'I’d ask her nicely. You’ll be breathing it.');
  if (!f('singer')) {
    if (!f('letout')) { if (has('glassline')) return G('c2let', 'Let Corin out.' + own, 'You’ve a line that gives. He’s on one that doesn’t.', 'Use the glass line on him.'); return !f('tight') ? G('c2corin', 'Find somebody to sing with Mrs Hobday.' + own, 'Flat as a tray, she said. I only know one man that flat.', 'Corin. He’s by his lamp, on the quay. He’s *always* by his lamp. Ask him why.') : !has('reel') ? G('c2reel', 'Corin is tied too short. Find a longer line, and something to wind it on.' + own, 'The Shearwater dropped something on the quay.', 'By the glassworks end. A reel. It’s got your name on it, or as good as.') : G('c2line', 'Corin is tied too short. Have a longer line made.' + own, 'It needs to hold on and still give. Who do we know that pulls things very thin?', 'Agnes. Show her the reel.'); }
    return f('coming') ? G('c2sing', 'Go up to the roofs. Corin’s gone to sing.' + own, 'You can hear him from here.') : G('c2ask', 'Ask Corin to sing with Mrs Hobday.' + own, 'He’s off the lead. Go and ask him.');
  }
  if (n < 4) return G('c2firsts' + n, 'Find four things nobody above ever did first. So far: ' + n + ' of 4.', 'Somebody’s first. Ask them what they’d like to *make*.', !has('biscuit') ? 'Dilly’s baking everybody’s biscuits but her own. Give her an idea with a face on it.' : !has('drawing') ? 'The small one draws. Don’t say it’s lovely. Ask about the legs.' : 'Agnes has a row of glasses that won’t stand up. Ask her to make one on purpose.');
  return G('c2dive', 'Go down the ladder to Purl Street.', 'It’s the thing with the rungs.');
};
}
