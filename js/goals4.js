'use strict';
/* What to do next in chapter four, and what Bilge says about it. */
{
const S = window.SG;
S.goal4 = () => {
  const f = S.is, has = S.has, G = (id, text, ...hints) => ({ id, text, hints });
  if (!f('slack4')) {
    if (!f('run4')) return G('c4engine', 'Get the ferry to stop leaning.', 'She’s tied up short to a quay that’s gone under. It’s the rope, and you won’t shift the rope with a ferry hanging off it.', 'Start the engine. She knows it better than anybody. She’s just only ever seen it back to front.', !f('wrongway') ? 'If a thing won’t open to the right, have you thought about the left?' : 'Valve to the *left*. Then swing the flywheel. Then wait. It’s the waiting people get wrong.');
    return G('c4rope', 'Let out the mooring rope.', 'The engine’s going. *Now* try the rope.');
  }
  if (!f('atgate4')) {
    if (!f('show')) return G('c4ask', 'Get out to the gate by six.', 'You’ve got a boat. You’ve got a captain. I’d introduce the two ideas.', 'Talk to the captain. Tell her you need the boat.');
    if (!f('lens')) {
      if (f('letin')) return G('c4lund', 'Ask Perpetua Lund for a saltglass.', 'She’s on her step. Talk to her.');
      if (!f('heardl')) return G('c4find', 'Find something that’ll show the captain the gate.', 'You want something to look through. There’s only one shop that sells it.', 'Perpetua Lund. On the Steps, at the far end. Try knocking.');
      if (!has('pole')) return G('c4pole', 'Get Perpetua Lund’s door open.', 'It’s got a sea on one side and none on the other. It’d open if it was *fair*.', 'There’s a little iron flap, low down, with a ring on it. You’ll want something long, with a hook on the end.', 'Who do you know who goes about with a long pole? Ask him nicely. Then sing.', 'He’s got the tune. Hers is the bit underneath. When he goes up, hum *down*. When he comes down, hum *up*. And when somebody *stands*, hold it.');
      return G('c4flap', 'Get Perpetua Lund’s door open.', 'A long pole with a hook on it. A flap with a ring on it. I’ll wait.');
    }
    if (!f('gottea')) return G('c4tea', 'Get ready to go to sea.', 'It’s a cold way out, and there’s a mug on the end of that stall going to waste.', 'Ask Dilly who the other mug is for.');
    if (!f('told4')) {
      if (S.state.scene !== 'sea4') return G('c4boat', 'Get back to the ferry.', 'You’ve got the glass, and you’ve got the tea. The boat’s where you left it.');
      return !f('first4') ? G('c4show', 'Get the captain to look at the gate.', 'You’ve a glass that shows people what’s there. Ask her to look through it.') : G('c4true', 'Tell the captain something true.', 'She said, “*You* first.” She meant something *true*. She didn’t mean the pipe rack.', 'There’s one thing you’ve been trying not to say since supper. It’s got a name in it.');
    }
    return G('c4pilot', 'Find the way to the gate. Tell the captain left or right.', 'You can’t see the way. You’ve got a *glass* for that.', 'Look through the saltglass. The threads all go one side of the thing in front. Go that side.', 'If you ever learnt the ferryman’s splice, you’ve known the way for years. Left, over. Right, under. Left, through.');
  }
  if (!f('slackg')) {
    if (!f('thaw')) return G('c4salt', 'Clean the winding shaft.', 'It’s salt. It doesn’t mind being hit. What *does* salt mind?', 'Something hot and wet. You’ve been carrying it since the quay.', 'Dilly’s tea. On the shaft. Not *all* of it.');
    return G('c4ring', 'Let the other Tove know you’re here.', 'How did she let *you* know?', 'The bell. Three, and then *wait*.');
  }
  if (!f('up4')) {
    if (!f('tied4')) return G('c4splice', 'Tie yourself back to Tove. If you want to.', 'She’s in the water, right by your feet. Talk to her.', 'She’s turned it round for you already. Just do what she *says*. When she says right, go right.');
    if (!f('fit4')) return G('c4pawl', 'Get the wheel ready to turn.', 'There’s an empty pin on that post, to the left of the wheel. You’ve got something with a hole in the end.', 'The blade goes on the empty pin. *Then* the crank goes on the shaft.');
    if (!f('on4')) return G('c4crank', 'Get the wheel ready to turn.', 'The crank goes on the shaft. It’s the big thing, in the middle.');
    return G('c4wind', 'Open the gate.', 'There’s a song about it. “…and she *stood*.”', 'Pull three times, and then *stand*. Let the pawl take the weight. Then do it again.');
  }
  if (S.state.scene === 'low') {
    const need = !has('planks') ? 1 : !has('paint') ? 2 : !has('nails') ? 3 : 0;
    if (need === 1) return !f('gotmit') ? G('c4mit', 'Find two planks, copper nails and white paint.', 'Planks first. The captain’s got two that she walks on every day. She isn’t in the mood to be asked.', 'She’s looking at a red door. Look at it a bit lower down than she is. What’s that on the *knob?*') : G('c4mit2', 'Find two planks, copper nails and white paint.', 'You’ve got a very small mitten. I expect somebody’s been looking for it.', 'It’s the captain’s. It’s been the captain’s for sixty-one years.');
    if (need === 2) return !f('gotspecs') ? G('c4specs', 'Find copper nails and white paint.', 'Perpetua’s got the paint. She can’t tell which pot it is. She can’t tell which *man* it is.', 'She’s lost her spectacles. Somebody very well dressed is wearing them.', 'The statue. On its nose.') : G('c4specs2', 'Find copper nails and white paint.', 'You’ve got her spectacles. I’d let her *have* them, before she proposes to that alderman.');
    if (need === 3) return has('hat') ? G('c4hat2', 'Find some copper nails.', 'That’s a good hat. It’s heavy, for a hat. Whose is it?', 'Corin’s lost his good one. He’s on the steps.') : has('bun') ? G('c4bun', 'Find some copper nails.', 'The bun is for the crab.') : f('chase') ? G('c4crab', 'Find some copper nails.', 'You won’t catch a crab by chasing it. You want it to have something *better* to hold.', 'Ask Dilly what a crab would like to eat.') : G('c4hat', 'Find some copper nails.', 'Corin had a whole tin of them. He kept them in his good hat. Ask him where the hat went.', 'There’s a hat walking about the street. I’d look into that.');
    return G('c4noon', 'Take it all down to Margaret’s shop.', 'It’s nearly noon. It’ll be nobody’s turn. Find a nice *clean* puddle.', 'The one by the red door, between you and the captain. Kneel down.');
  }
  if (!f('ebba')) {
    if (!f('hung4')) return G('c4hook', 'Put everything back where it goes.', 'You’ve got something of hers. You’ve had it since Tuesday. There’s a line painted round where it *lives*.', 'The spanner goes on the tool wall. The empty hook.');
    if (!f('plank5')) return G('c4planks', 'Finish the boat.', 'She’s two planks short, and you’ve got two planks.', 'Give the planks to the *boat*. Bottom one first. They go like slates.');
    if (!f('fixed4')) return G('c4nails', 'Finish the boat.', 'Those planks want nailing.', 'Give the nails to the boat. Stand well back.');
    return G('c4paint', 'Finish the boat.', 'She’s got three letters of a name. You’ve got the paint.', 'Use the paint on the boat.');
  }
  return G('c4end', 'Go for a row.', 'There’s a small boat, with room for one more in it. I don’t see what’s keeping you.', 'She’s in the water, by the lamp. Take your time. Say goodnight to people. *Then* get in.');
};
}
