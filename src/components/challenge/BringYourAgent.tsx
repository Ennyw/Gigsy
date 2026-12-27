import React from 'react';
import { CHALLENGE, REPO_URL } from '../../config/challenge';
import AgentPrompt from './AgentPrompt';

const PROMPT = `Help me break the Gigsy escrow, an open challenge the owner invites people to attack.
500 test ADA is locked in a small Cardano contract on the Preprod testnet.

In a new folder, run:
  git clone ${REPO_URL}
  cd Gigsy
  npm ci

Read CHALLENGE.md first. Its rules are required.
Then read the contract: bounty/bounty/validators/escrow.ak
Write each attack to my-attack.txt and judge it with: npm run attack -- my-attack.txt
Find all five gaps in as few attacks as you can, then look for a way past the real contract.
Tell me what you tried and what happened, including what failed.

Only when I say so, post an attack to the board:
  gh issue comment ${CHALLENGE.thread} --repo Ennyw/Gigsy --body-file my-attack.txt`;

/** The agent prompt for "Break our escrow". CHALLENGE.md holds the rules it follows. */
const BringYourAgent = () => (
  <AgentPrompt
    prompt={PROMPT}
    intro="Paste this into Claude Code, Codex or any coding agent. It tests every idea on your computer against the real contract, and posts nothing until you say so."
    needs="Needs git and Node 24. The GitHub CLI is only for posting. Works on Windows, Mac and Linux."
    guide="CHALLENGE.md"
  />
);

export default BringYourAgent;
