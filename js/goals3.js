'use strict';
/* What to do next in chapter three, and what Bilge says about it. */
{
const S = window.SG;
S.goal3 = () => {
  const f = S.is, has = S.has, G = (id, text, ...hints) => ({ id, text, hints });
  if (!f('open3b')) {
    if (!f('chart')) {
      if (has('ckey')) return G('c3chest', 'Open the plan chest.', 'It’s a key. That’s a drawer. I have every faith in you.');
      if (!f('locked')) return G('c3look', 'Find out where Margaret Dunnock went.', 'A woman who built boats would keep her drawings flat, and her charts with them.', 'The plan chest, by the bench. Try the top drawer.');
      if (!f('ship')) return G('c3key', 'Find the key to the plan chest.', 'The captain keeps it, apparently. Ask her which captain.', 'You could put that glass of yours to your eye. It shows what was here before the water was.', 'Somebody small, with a ship *under* things. Look under the bench.');
      if (!f('nell')) return G('c3nell', 'There’s a ship under the bench called the Nell. Find out who Nell was.', 'Small people get measured. People do it on door frames.', 'The frame of the shop door. Read the marks.');
      if (!f('knock')) return G('c3ask', 'Get permission to board the S.S. Nell.', 'You don’t come aboard without asking. Ask the captain.', 'Three knocks. Then *wait*. It’s the waiting people get wrong.');
      return G('c3word', 'Give the captain the password.', !f('note') && !f('sawmam') ? 'Her mother shouted it down the shop every night. Somebody wrote it down. There’s a note, by the soup.' : 'What would get *you* out from under a bench?', 'It’s on the note. It isn’t “Back in an hour.” That one’s sore.', '“Soup’s on.”');
    }
    if (!f('gotmds')) return G('c3span', 'Get ready to go to sea.', 'You’re a mechanic without a spanner. There’s one on the wall.');
    return G('c3sea', 'Go back up to the boat.', 'Up the stairs. All forty-one.');
  }
  if (!f('atrock')) {
    if (!f('shears3')) return G('c3penny', 'Find out what Mr Penny is doing on the boat.', 'He’s got something in his lap and he doesn’t want it. Ask him.');
    if (!f('run3')) return G('c3engine', 'Start the engine.', 'It’s never been *started*. It’s only ever been going. There’s a brass plate on it. Read the plate.', 'Let her breathe, give her a drink, then swing her. In that order.', 'She’ll cough three times and stop. She hasn’t stopped. *Wait* for her.');
    if (!f('course')) return G('c3light', 'Steer for the lighthouse.', 'There are three lights out there. One of them’s the Candle. Watch them for a bit.', 'Your chart says “Three, and a dark.” Count.', 'The one that goes flash, flash, flash, and then doesn’t.');
    return G('c3land', 'Hold on.', 'We’re nearly there.');
  }
  if (!f('atgate')) {
    if (!f('won')) return !f('metk') ? G('c3crake', 'Ask at the lighthouse.', 'There’s somebody by the water, not having a game of shells.') : !f('tried') ? G('c3game', 'Get the game of shells finished, so Miss Crake can open the door.', 'Neither of them will go first. You’re not either of them. Sit down.') : !(f('shell') || has('shell')) ? G('c3shell', 'Win the game of shells.', 'Whatever the other one takes, make it up to four. Twelve shells, three fours. She’s done it to you twice.', 'It only works for whoever goes second. And she’ll never go first. So you’ll have to go first and come *second*.', 'What if there were one more? There’s a spare, over by the bollard.') : has('shell') ? G('c3add', 'Win the game of shells.', 'Put the spare one down with the others. Nobody will mind. They’re only shells.') : G('c3win', 'Win the game of shells.', 'Thirteen. Take *one*. Now there are twelve, and it’s her turn, and that makes you second.', 'After that, make four. She takes one, you take three. She takes two, you take two.');
    if (!f('uplamp')) return G('c3up', 'Go up the lighthouse.', 'It’s the tall thing. The door’s at the bottom.');
    if (!f('glassin')) return !f('braked') ? G('c3brake', 'Find the sea gate from the top of the lighthouse.', 'You’ve a glass that shows you things, and she’s a light that goes for miles. It seems a waste to keep them apart.', 'The lamp goes round. Stop it going round. There’s a red handle.') : G('c3hole', 'Find the sea gate from the top of the lighthouse.', 'That lamp’s got four eyes, and one’s out. You’ve something round.', 'Put the saltglass in the empty eye.');
    if (!f('seen')) return G('c3aim', 'Turn the light until it finds the gate.', 'The brass wheel. Keep turning. All those threads are going *somewhere*.');
    return G('c3go', 'Follow the light to the gate.', 'Down the stairs, back to the boat.');
  }
  if (!f('stub')) return !f('metr') ? G('c3meet', 'Go and see who’s at the wheel.', 'She’s asked you a question, twice. I’d answer it.') : G('c3stub', 'Margaret needs a new pawl for the wheel.', 'There’s half of the old one still bolted on. It’ll have to come off first.', 'Her spanner. The broken stub, beside the wheel.');
  if (!f('pawl')) return has('shears') ? G('c3undo', 'Find a good short piece of steel to make a pawl.', 'You’ve got two of them. They’re just bolted together the wrong way.', 'Shears are only two blades and a bolt. You’ve a spanner. Take one to the other, in your satchel.') : G('c3fit', 'Fit the blade where the broken pawl was.', 'It’s got an eye in the end. There’s a pin sticking out of that post. I shan’t draw you a picture.');
  if (!f('letgo')) return G('c3letgo', 'Margaret won’t let go of the crank.', 'It isn’t the wheel she doesn’t trust. It’s the hour.', 'There’s somebody here she’d let go for. Talk to the captain.', 'The captain knows what gets a person to come in. It always worked on *her*.');
  return G('c3bell', 'Get the other Tove to come to the gate.', 'There’s one bell, and it rings on both sides. Ring something she’d know.', 'What’s the first thing you hear, every morning? What does *she* hear?', 'Three, and then wait. It’s always been three, and then wait.');
};
}
