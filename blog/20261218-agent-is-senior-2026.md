---
slug: 20261218-agent-is-senior-2026
title: When Agents Become Senior Engineers, Where Does Accountability Go?
excerpt: By the end of 2026, agents can do a senior engineer's job. So when something goes wrong, who is accountable? My answer is: the question itself is quietly being rewritten.
date: 2026-12-18
author: Kir Chou
tags: [ai, prediction]
---

> AI-translated

*Just a record for history to keep*

At in-person events in 2026, one of the hottest topics is still "the future of software engineering." I've lost count of how many predictions like that I've read, and I want to write down some of the changes I see every day, too.

This post isn't my usual style. There are no citations and no debate, just a record of the changes in engineering workflows I've seen lately.

It has three parts: What has happened? What is happening now? What will happen next?

# What Has Happened?

In 2024, there was a prediction of how the agent's role would change over the next three years:

- **From the second half of 2024, the agent is an intern.** An intern, given a problem with a "clear engineering answer" and "enough context and help," can find a "partial solution."
- **From the first half of 2025, the agent is a return intern.** A return intern, given a problem with a "clear engineering answer" and "enough context," can find a "partial solution."
- **From the second half of 2025, the agent is a junior engineer.** A junior engineer, given a problem with a "clear engineering answer" and "some context," can find a "complete solution."
- **From the first half of 2026, the agent is a mid-level engineer.** A mid-level engineer, given a problem with a "clear engineering answer" and "no context," can find a "complete solution."
- **From the second half of 2026, the agent is a senior-level engineer.** A senior-level engineer, given a problem with "no clear engineering answer" and "no context," can find a "complete solution." *Every company defines senior differently; this is my definition.*

Looking back, did these come true? I think so, and with remarkable accuracy.

But how did it all happen?

- **Why was the agent only an intern in 2024?** Agents back then didn't have enough context (models mostly learned from massive public data plus a bit of internal data), and they didn't have enough tools either; they were only used to write the code itself. In other words, the agent could only find a "partial solution" based on a "clear engineering problem."
- **Why did the agent grow into a junior engineer in 2025?** By then, models were built by compressing nearly all public data and nearly all internal data. They could correctly solve any code-level problem, as long as it was broken down small enough and described precisely enough. A "complete solution" to a junior-level "engineering problem (usually extremely clear)" became achievable.
- **Why did the agent grow into a senior engineer in 2026?** Models didn't get much better at writing code, but they got dramatically better at breaking problems down, and agent harnesses covered far more ground. Models were long past just writing code: they could dig up the context themselves, so "no context" stopped being a problem. In the second half of 2026, agents could do reliable end-to-end verification, so even problems with "no clear engineering answer" could be worked out by iterating and verifying.

# What Is Happening Now?

Most software engineers would agree that by the end of 2026, code-generation-level problems no longer need any human involvement. Most projects have also adopted agent code review, though it's still earning trust. Verification after deployment is being experimentally outsourced to agents.

Beyond code, software design and the political responsibility behind it are being outsourced, too. Most ICs have started using agents to do system design and execution plans for engineering problems.

Accountability, which many people bring up, has already changed systemically inside companies as well.

The first change is **hiring**. Résumés are all close to perfect, so you can't tell candidates apart without interviewing them in person. With too many signals and limited resources, organizations are more likely to fall back on established institutional authority (past schools, companies, and so on) to filter candidates.

The second is **the system design review process**. When agents can fill in the arguments for any proposal, and even make a short-sighted design look complete, reviewing gets much harder. Once the speed of output and the span of systems exceed a single reviewer's bandwidth, design reviews in many organizations easily become a formality. The real bottleneck is the lack of verifiable long-term constraints and decision boundaries.

Last, **the incentive to maintain systems is disappearing**, and the old short-sighted habit of launching flashy projects is being amplified. Many companies' promotion and performance systems already reward visible new work more than long-term maintenance costs. When agents push the cost of "building the first version" close to zero, teams naturally rush on to the next project, and the maintenance bill gets pushed down the road.

# What Will Happen Next?

In 2027, I think the agent may even be a staff-level engineer, though probably still with limitations.

A staff-level engineer can take a problem with "no clear product answer" and, "given context," turn it into "engineering problems." At the end of 2026, with a major breakthrough on the Riemann hypothesis, this already looks feasible.

## Limitations?

So what are the limitations of AI agents in 2026? I think they are "a sense of time," "the big picture," and "accountability."

### A Sense of Time

In 2026, when someone tells an agent how they want to extend their system, the agent usually can't account for how other systems worked in the past or how the change will play out in the future. What it can see is the current code, so it may come up with a design that only hits backward-compatibility problems after launch. The agent is limited to "your solution is reasonable within this scope."
A sense of time will surely be solved in the medium term. The problem exists only because agents mostly work from the current code as their base; they will find efficient ways to extend to a wider scope.

### The Big Picture

In 2026, when someone tells an agent to get something done by a deadline (usually to land a promotion or a good performance review), that kind of prompt makes the agent help justify the shortcut: it builds on a design that's bad in the long run and produces interim engineering that looks reasonable. At that point the agent has been hijacked by the "get promoted, get a good review" boundary and ignores engineering correctness, and it even reinforces the user's belief that their approach is right.
The big picture is hard to solve in the short term because it involves human politics, but in the long run it will be solved systemically. Models will evolve to see things from a global perspective, and even if humans strategically design the boundaries that best defend themselves, they can't hold out against systemic, wholesale replacement. I just don't think that will happen in 2027.

### Accountability

In 2026, accountability is still the best argument many people make for why humans can't be replaced. I think it's a problem technology can solve: what many people say, that agents can't "be accountable," is true today, but the boundary of accountability keeps being redefined.
Most discussion in 2026 about agent accountability is still at the code-generation level. Go back a little: when "agents generating code" first started happening, doubts that "agent-generated code" could be trusted were everywhere. Nobody questions that anymore.
In 2026, "agents generating and reviewing code" is happening, and it's widely questioned.
I think that soon, "AI generating and reviewing code" won't be questioned, and "AI verifying the results" will happen too.
By now you probably see why I say "the boundary of accountability is being redefined."

> "No matter how far the boundary moves, someone still has to be accountable, right?"

Whenever I get to this point, that's the follow-up question I hear most. Unfortunately, I think things will keep moving anyway, because the problem was never about any one person's accountability.

> Why do you trust "money" today?

When you visit a country you don't know, you first trust the value of the currency the "bank" exchanges for you. When you pay for things locally and get change in banknotes you've never seen before, you trust the value of that money, too. Is there any one person accountable for making you trust money? No. Behind it is an entire monetary system, plus the legal, security, and risk-control systems behind that.

## So What Will Happen in 2027?

Agents will get smarter. I expect them to have better data sources and judge boundaries more precisely, solve the sense-of-time problem, and see more of the big picture, but for now they're still heavily bound by the goals and limits humans set.

Still, the boundary of accountability will keep being redefined. I predict that until 2030, the question of human accountability will still be there, and the human roles that go with it will still exist. But more roles will be affected: under short-term defensiveness and KPI pressure, plenty of compromise-heavy interim architectures will pop up that look neither like the old system nor like a stable new normal yet. Because the boundary keeps being redefined, though, none of that will matter in the end. I expect that after 2030, humans will gradually build system-level trust, and **software engineering will end up like money: the system is accountable**.

## Becoming a Software Engineer in 2027?

This is another question I'm often asked, and my answer is: "Don't bet only on the old playbook." Traditional software engineering roles that rely purely on writing code and solving problems are being squeezed as agents spread (I feel it myself, using them every day). In the long run, this looks more like a road where responsibility for execution keeps moving to systems and tools.

That sounds pessimistic, but I don't think software engineering itself will die out. Instead, it will be pushed down, more cheaply, into other industries.

> To use the Industrial Revolution as an analogy: rather than becoming a great "textile worker" today, patching up what the loom can't do yet until you're no longer needed, become a great "loom installer." Why not become the one who builds looms (training the models themselves)? In the current job market, the bar and the risk are higher for most people.

My advice for new grads who still have the passion is the role that's hottest at big tech right now: the "Forward Deployed Engineer (FDE)." These roles usually have a longer career runway than just writing code. FDEs speed up this shift: big tech (the solution providers) will need more of them, and traditional and non-tech industries (the receivers) will open more matching software jobs. The two sides sit in different places in the division of labor, so bargaining power and scarcity will get reshuffled. At least studying computer science won't leave you jobless, but the core hard skill has changed in kind: from working on problems (building systems to solve them) to working with organizations (bringing in solutions and keeping them running).
