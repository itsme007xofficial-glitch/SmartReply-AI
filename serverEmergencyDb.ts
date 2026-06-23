import { SupportedLanguage } from "./src/types";

export interface EmergencyOption {
  refined: string;
}

export interface CategoryOptions {
  // Key format: `${mode}_${length}_${intensity}`
  [key: string]: string;
}

export const EMERGENCY_DB: Record<string, CategoryOptions> = {
  boundary: {
    "casual-to-professional_short_mild": "I have prior personal commitments this evening, but I will make sure this is my top priority first thing tomorrow morning.",
    "casual-to-professional_short_balanced": "I am unable to stay late tonight due to personal scheduling commitments. I will resume progress on this first thing in the morning.",
    "casual-to-professional_short_assertive": "I have an evening boundary and will be logging off at my usual time. Let's schedule time tomorrow morning to align on this task.",
    "casual-to-professional_detailed_mild": "Thank you for reaching out. While I understand the urgency of this request, I have a personal commitment this evening and will need to log off at my usual time. I would be happy to prioritize this immediately when I sign on tomorrow morning to ensure it is completed promptly. Let me know if we can schedule a quick touchpoint then.",
    "casual-to-professional_detailed_balanced": "I wanted to let you know that I am unable to extend my hours this evening due to personal commitments. To ensure this deliverable meets our standards, I will focus on it as my primary objective tomorrow morning. I appreciate your understanding and will keep you updated on my progress.",
    "casual-to-professional_detailed_assertive": "To maintain sustainable output and meet my personal schedule, I will be signing off at my regular time tonight. I have scheduled time tomorrow morning to focus solely on completing this task. If there are blockers or specific items you'd like me to address first, please leave them in my inbox.",
    "professional-to-casual_short_mild": "Hey! I've got to run for some personal stuff tonight, but I'll jump right on this first thing tomorrow.",
    "professional-to-casual_short_balanced": "Logging off for the night! I'll pick this back up tomorrow morning and get it sorted out.",
    "professional-to-casual_short_assertive": "Wrapping up for the day now. Let's tackle this tomorrow morning when we're back online.",
    "professional-to-casual_detailed_mild": "Thanks for letting me know! I really wish I could stay and help out tonight, but I have some family commitments I can't miss. I'm going to make sure this is the absolute first thing I look at tomorrow morning. I'll make sure it gets done quickly!",
    "professional-to-casual_detailed_balanced": "Hey there, I have to log off now to take care of some personal errands. I will make sure to dive straight into this tomorrow morning and get everything back on track. Thanks for understanding, and have a great night!",
    "professional-to-casual_detailed_assertive": "Logging off at my usual time tonight to keep a good work-life balance. I'll resume progress on this first thing tomorrow. Let's catch up in the morning to discuss any open questions."
  },
  meetings: {
    "casual-to-professional_short_mild": "To make the most of everyone's schedule, I suggest we coordinate via email rather than holding a live discussion for this update.",
    "casual-to-professional_short_balanced": "In the interest of efficiency, I recommend we address these items asynchronously. I will share a progress report via email instead.",
    "casual-to-professional_short_assertive": "We can address this topic asynchronously. I suggest canceling the scheduled meeting and resolving these action items in writing.",
    "casual-to-professional_detailed_mild": "Thank you for scheduling this. However, looking at the agenda, I believe we can save valuable team time by handling these updates asynchronously. I have prepared a comprehensive draft outlining our status and next steps. Let's address any follow-ups directly in the shared document to optimize our schedules.",
    "casual-to-professional_detailed_balanced": "I believe our upcoming meeting can be resolved more efficiently via written updates. To respect everyone's time and avoid calendar fatigue, I propose we cancel the live session and share our updates asynchronously in the main project channel. I am happy to consolidate the feedback.",
    "casual-to-professional_detailed_assertive": "This agenda does not warrant a live meeting. To optimize our development bandwidth, I suggest we cancel this session and move the discussion to our asynchronous document. I will supply my detailed updates there, and we can address outstanding questions in writing.",
    "professional-to-casual_short_mild": "Hey! Let's save some time and just handle this over chat or email instead of a meeting.",
    "professional-to-casual_short_balanced": "No need for a full meeting on this! I'll ping everyone with a quick written update instead.",
    "professional-to-casual_short_assertive": "Let's skip the meeting. We can easily sort this out asynchronously in our team channel.",
    "professional-to-casual_detailed_mild": "Hey team, I was looking at our agenda and thought we might save ourselves some screen time. Let's skip the live call today and just post our updates in the main channel. I've already put together my progress notes so we can discuss them asynchronously!",
    "professional-to-casual_detailed_balanced": "Hi there! I think we can wrap this up much quicker without another video call. Let's cancel the meeting and swap notes asynchronously. I will share a quick breakdown of my items, and you can add your thoughts whenever you have a free minute.",
    "professional-to-casual_detailed_assertive": "Let's cancel today's meeting and work asynchronously. We all have a lot on our plates, and a quick written check-in will be much more efficient. I'll start a thread in our channel for everyone's updates."
  },
  instructions: {
    "casual-to-professional_short_mild": "To ensure we align with the project goals, please review the provided guidelines before proceeding with the next steps.",
    "casual-to-professional_short_balanced": "It appears the specified specifications were missed. Please review the documentation and revise the work accordingly.",
    "casual-to-professional_short_assertive": "The current submission does not follow the detailed instructions provided. Please re-align with the shared guidelines immediately.",
    "casual-to-professional_detailed_mild": "Thank you for your effort on this deliverable. Upon review, it seems some of the specific requirements detailed in our guidelines were overlooked. To ensure we are fully aligned, could you please take a moment to review the shared documentation and update these sections? Let me know if you need any clarification.",
    "casual-to-professional_detailed_balanced": "It looks like the latest updates did not incorporate the instructions we aligned on earlier. To maintain quality and meet our deadlines, please review the project documentation and adjust the implementation to match the required specifications. I appreciate your attention to this detail.",
    "casual-to-professional_detailed_assertive": "The recent work is out of alignment with the clear instructions and documentation previously provided. To avoid further delays, please pause current tasks, thoroughly review the specifications manual, and resubmit the work fully matching all defined criteria. Thank you.",
    "professional-to-casual_short_mild": "Hey, it looks like a few of the original instructions got missed here. Do you mind checking the guide and fixing those up?",
    "professional-to-casual_short_balanced": "Looks like we missed the guidelines on this one! Let's do a quick pass to align it with the original steps.",
    "professional-to-casual_short_assertive": "This doesn't match the documentation we sent. Please re-read the guidelines and redo this section.",
    "professional-to-casual_detailed_mild": "Hey there! Thanks for putting this together, but I noticed that a few of the guidelines from our project notes got missed in this version. Would you mind taking another look at the docs and adjusting these parts? I want to make sure we're fully on the same page. Let me know if you have any questions!",
    "professional-to-casual_detailed_balanced": "Hey! It seems like the original instructions weren't fully followed on this round. Let's take a quick step back, review the specifications we mapped out in the shared guide, and rewrite this part to match. It'll save us a lot of back-and-forth later on. Thanks a ton!",
    "professional-to-casual_detailed_assertive": "This current version bypasses the step-by-step instructions we agreed on. We need to keep things consistent, so please stop and review the guidelines before doing any more work on this. Let's make sure the next draft matches the requirements exactly."
  },
  serious_error: {
    "casual-to-professional_short_mild": "We have encountered an issue with the database. I am actively working on restoring it and will keep you updated.",
    "casual-to-professional_short_balanced": "A database anomaly occurred, impacting system availability. I have initiated our recovery plan and will share updates shortly.",
    "casual-to-professional_short_assertive": "A critical system error was identified during updates. I am leading the resolution and expect services to be restored soon.",
    "casual-to-professional_detailed_mild": "Please accept my sincere apologies. We encountered a serious issue during database maintenance that resulted in unexpected downtime. I have successfully identified the root cause and am currently restoring the affected systems from our backups. I will provide continuous status updates until we are fully online.",
    "casual-to-professional_detailed_balanced": "I want to inform you that a critical system error occurred during my recent database updates. I have immediately initiated our disaster recovery protocols and am actively working to resolve the issue and restore normal operations. I take full responsibility and will keep everyone informed of our progress.",
    "casual-to-professional_detailed_assertive": "A critical database outage was triggered during deployment. The incident response is underway, and I am executing the restoration workflow from our secure backups. I am treating this with the highest priority and will deliver a full post-mortem once services are stabilized.",
    "professional-to-casual_short_mild": "Hey everyone, I made a mistake and broke the database. I'm really sorry! Working on fixing it right now.",
    "professional-to-casual_short_balanced": "The database had a bit of a crash, but don't worry! I'm on it and working to get us back up and running.",
    "professional-to-casual_short_assertive": "We hit a critical database issue. I'm on top of it and working to resolve it as fast as possible.",
    "professional-to-casual_detailed_mild": "Oh no, I'm so sorry! I made a major blunder during my database update and things went offline. I feel terrible about this, but please rest assured I'm already on it. I'm actively restoring our database from backups right now and will ping you the second we're safe and online!",
    "professional-to-casual_detailed_balanced": "Hey team, a quick heads-up that we hit a serious snag with the database and some services are currently down. I am working on the restore process as we speak and expect us to be fully operational shortly. Thank you so much for your patience while I sort this out!",
    "professional-to-casual_detailed_assertive": "The database went down during my recent changes, causing a brief outage. I've already isolated the problem and am working through the recovery steps to bring everything back online. I'll post updates here as soon as we make progress."
  },
  pay_increase: {
    "casual-to-professional_short_mild": "Based on my recent contributions and increased responsibilities, I would like to request a formal salary review.",
    "casual-to-professional_short_balanced": "Given the expansion of my role and deliverables, I would appreciate scheduling a time to discuss a salary adjustment.",
    "casual-to-professional_short_assertive": "My expanded workload and proven contributions warrant a compensation adjustment. Let's schedule a salary review.",
    "casual-to-professional_detailed_mild": "I would appreciate the opportunity to discuss my compensation in light of my recent performance and expanded scope of work. Over the past few months, I have taken on additional responsibilities and successfully delivered key milestones. I look forward to aligning my salary with these contributions during our review.",
    "casual-to-professional_detailed_balanced": "I am writing to request a formal review of my compensation. Since my last review, my responsibilities have grown significantly, and I have consistently exceeded my core deliverables. I would value a dedicated discussion to align my salary with the current market value of my expanded role.",
    "casual-to-professional_detailed_assertive": "Given my track record of high performance and the significant expansion of my responsibilities, I am requesting a formal salary review. I have prepared a summary of my achievements and business impact, and would like to schedule a time this week to finalize an equitable compensation adjustment.",
    "professional-to-casual_short_mild": "Hey! I've been taking on a lot of extra work lately and would love to chat about a quick pay adjustment.",
    "professional-to-casual_short_balanced": "I'd love to set up some time soon to chat about my role, achievements, and reviewing my current compensation.",
    "professional-to-casual_short_assertive": "My responsibilities have grown a lot, and I'd like to schedule some time to discuss updating my compensation.",
    "professional-to-casual_detailed_mild": "Hey there! I was hoping we could sit down sometime soon to chat about my growth here. I've really enjoyed taking on new challenges and helping the team succeed over the last few months. Since my workload has grown quite a bit, I'd love to discuss adjusting my salary to match this new scope!",
    "professional-to-casual_detailed_balanced": "Hi! I wanted to check if we could schedule a quick chat to discuss my compensation. My role has evolved quite a bit recently, and I've been happy to step up and handle these new tasks. I'd love to review my pay to make sure it aligns with my current responsibilities. Thanks!",
    "professional-to-casual_detailed_assertive": "I want to schedule some time to talk about a pay raise. With all the new projects I've been leading and the extra responsibilities I've taken on, my current compensation doesn't really reflect my daily contributions anymore. Let's catch up this week to discuss."
  },
  casual_followup: {
    "casual-to-professional_short_mild": "I hope you are having a productive week. When you have a moment, I would appreciate a quick update on this project.",
    "casual-to-professional_short_balanced": "I am following up on our previous conversation to see if you have any updates regarding this deliverable.",
    "casual-to-professional_short_assertive": "Please provide an update on the status of this project at your earliest convenience to ensure we remain on schedule.",
    "casual-to-professional_detailed_mild": "I hope this message finds you well. I wanted to follow up on our discussion regarding the pending project updates. Whenever you have a spare moment in your schedule, I would greatly appreciate a brief status check so we can align our next steps. Thank you for your time!",
    "casual-to-professional_detailed_balanced": "I am checking in to see if you have any updates on the outstanding deliverables we discussed. Keeping these items aligned will help us maintain our current sprint velocity. Please let me know if you run into any blockers or need additional resources on my end.",
    "casual-to-professional_detailed_assertive": "I am following up to obtain the status of the deliverables from our last check-in. We are approaching our weekly review milestone, and we need this data finalized to prevent bottlenecking the next phase. Please share your current progress by the end of the day.",
    "professional-to-casual_short_mild": "Hey there! Just wanted to do a super quick check-in to see how things are coming along with this.",
    "professional-to-casual_short_balanced": "Checking in on this! Let me know if you have any updates or if there's anything I can help with.",
    "professional-to-casual_short_assertive": "Following up on this project. Let me know when you've got a status update for me.",
    "professional-to-casual_detailed_mild": "Hey! Hope you're having a wonderful week so far. I just wanted to drop a quick note to see how that project is going. No rush at all, just want to see if you've had a chance to look at it or if you need any feedback from my side to help move things along!",
    "professional-to-casual_detailed_balanced": "Hi there! I'm checking in to see if there are any updates on the items we chatted about. Let me know if you've made any progress or if you're stuck on anything—happy to jump on a quick huddle if you want to brain-dump! Hope your day is going great.",
    "professional-to-casual_detailed_assertive": "Hey, following up on our last thread to see where we stand with these deliverables. We need to wrap this up soon to stay on track, so please let me know your current status as soon as you have a moment. Thanks!"
  },
  decline_invite: {
    "casual-to-professional_short_mild": "Thank you for the invitation, but I am unfortunately unable to attend due to prior commitments.",
    "casual-to-professional_short_balanced": "I appreciate the invitation. Regrettably, I will have to decline due to a conflict in my schedule.",
    "casual-to-professional_short_assertive": "Thank you for thinking of me. I am unable to attend this event as I have other scheduling commitments.",
    "casual-to-professional_detailed_mild": "Thank you so much for the kind invitation to the upcoming team gathering. Unfortunately, I have a personal scheduling conflict on that day and will not be able to attend. I hope everyone has a wonderful time, and I look forward to connecting with the team soon.",
    "casual-to-professional_detailed_balanced": "I appreciate the invitation to join the social gathering. Due to prior commitments, I am unable to attend this time. Thank you for including me in the invite list, and I hope the event is a great success for everyone who participates.",
    "casual-to-professional_detailed_assertive": "Thank you for the invitation. I am writing to let you know that I am unable to attend due to scheduling conflicts. I appreciate the gesture and hope everyone has an enjoyable event. I will see you all in our next scheduled working session.",
    "professional-to-casual_short_mild": "Thanks so much for the invite! I really wish I could make it, but I have another commitment that day.",
    "professional-to-casual_short_balanced": "Thank you for the invite! I won't be able to make it to this one, but hope you guys have an awesome time!",
    "professional-to-casual_short_assertive": "Thanks for thinking of me! I can't make it to this event, but have fun!",
    "professional-to-casual_detailed_mild": "Hey! Thank you so much for inviting me to the team party. It sounds like it's going to be a blast, but sadly I won't be able to make it this time around due to some other plans I've already made. I'll definitely miss hanging out with everyone—hope you all have a fantastic time!",
    "professional-to-casual_detailed_balanced": "Hi there! Thanks a lot for the invite to the gathering. I'd love to join, but I have a prior conflict that evening so I'll have to sit this one out. I appreciate you reaching out and keeping me in the loop! Hope the event is super fun, catch you later!",
    "professional-to-casual_detailed_assertive": "Thanks for the invitation! I won't be able to make it to this event due to other plans. I hope the team has a great time celebrating, and I will catch up with everyone when I'm back in the office tomorrow."
  },
  deliverable_delay: {
    "casual-to-professional_short_mild": "I am running slightly behind schedule on this deliverable. I appreciate your patience as I finalize it.",
    "casual-to-professional_short_balanced": "Due to unexpected complexities, this project is slightly delayed. I anticipate completing it within the next 48 hours.",
    "casual-to-professional_short_assertive": "I require a brief extension on this deliverable to ensure quality. I will submit the completed work by Friday.",
    "casual-to-professional_detailed_mild": "I wanted to provide a quick update on my progress. I have encountered a few minor challenges that are taking slightly longer to resolve than anticipated, resulting in a brief delay. I truly appreciate your patience and understanding, and will deliver the polished final version shortly.",
    "casual-to-professional_detailed_balanced": "I am writing to let you know that this deliverable will be slightly delayed. We ran into some unexpected integration issues that require additional validation. I am actively working through these items and expect to have the final output ready for review by tomorrow afternoon.",
    "casual-to-professional_detailed_assertive": "Please be advised that the deadline for this deliverable has been adjusted to Friday. We have encountered scope complexities that require more rigorous analysis to meet our quality benchmarks. I have allocated extra bandwidth to complete this and will publish the final status report then.",
    "professional-to-casual_short_mild": "Hey, running a little bit behind on this task! Thanks so much for your patience while I wrap it up.",
    "professional-to-casual_short_balanced": "Hit a tiny speed bump with this project! I'll need another day or two to get it fully finished.",
    "professional-to-casual_short_assertive": "I'm going to need some extra time on this task. I will have it ready for you by tomorrow afternoon.",
    "professional-to-casual_detailed_mild": "Hey there! Just wanted to give you a heads-up that I'm running a bit behind on this task. I ran into a few tricky details that I want to make sure I get 100% right. Thanks a million for being so patient—I should have everything completed and over to you very soon!",
    "professional-to-casual_detailed_balanced": "Hi! We ran into a small setback with the integration, so this project is going to take a little longer than expected. I am working on wrapping it up as we speak and should have it in your hands by tomorrow. Thanks for understanding, and let me know if you have any questions!",
    "professional-to-casual_detailed_assertive": "Hey, I need to push our deadline back by a couple of days. The current workload has thrown off my schedule slightly, and I want to make sure I don't rush the final review. I will have the complete files ready for you by Friday afternoon."
  },
  greetings: {
    "casual-to-professional_short_mild": "I hope you are having a wonderful and productive week.",
    "casual-to-professional_short_balanced": "I hope this message finds you well.",
    "casual-to-professional_short_assertive": "Please review the updates below.",
    "casual-to-professional_detailed_mild": "I hope this message finds you well and that you are having a pleasant week. I am reaching out to share some positive updates with you and want to ensure we have everything aligned. Thank you for your continued support.",
    "casual-to-professional_detailed_balanced": "I hope this message finds you well. I wanted to reach out and touch base regarding our ongoing project objectives. I appreciate your collaboration and look forward to our continued progress together.",
    "casual-to-professional_detailed_assertive": "Please find the requested project updates detailed below. I look forward to your feedback so we can proceed with the next phase immediately.",
    "professional-to-casual_short_mild": "Hi there! Hope you're having an absolutely amazing week so far.",
    "professional-to-casual_short_balanced": "Hi! Hope you're doing really well today.",
    "professional-to-casual_short_assertive": "Hey! Here are the updates you asked for.",
    "professional-to-casual_detailed_mild": "Hey there! Just wanted to say hi and hope you're having a wonderful and stress-free week. I'm super excited about how everything is coming together with our team, and I really appreciate you being such an awesome collaborator. Talk to you soon!",
    "professional-to-casual_detailed_balanced": "Hi! Hope you're having a great day today. I wanted to drop a quick note to say hi and see how everything is going on your end. Let's make sure to grab a virtual coffee sometime soon to catch up!",
    "professional-to-casual_detailed_assertive": "Hey! I wanted to send over these updates quickly so you can take a look. Let me know what you think when you have a moment, and let's keep this momentum going!"
  },
  general_business: {
    "casual-to-professional_short_mild": "I would appreciate your assistance with this task as your schedule permits.",
    "casual-to-professional_short_balanced": "Please review this request and provide your feedback at your earliest convenience.",
    "casual-to-professional_short_assertive": "Please take action on this pending request and confirm once completed.",
    "casual-to-professional_detailed_mild": "Thank you for your valuable support. I would greatly appreciate it if you could assist us with this current initiative whenever you have some free bandwidth. Your expertise will be incredibly helpful in ensuring we meet our goals. Thank you so much!",
    "casual-to-professional_detailed_balanced": "Please find the attached details for the new project task. I would appreciate it if you could review the requirements and share your feedback or questions so we can align on the execution plan. Thank you for your support.",
    "casual-to-professional_detailed_assertive": "The assigned task is now active and requires your immediate attention. Please review the defined specifications and execute the required actions to prevent any timeline slippage. Confirm completion once finished.",
    "professional-to-casual_short_mild": "Hey! Whenever you have a free minute, do you mind giving me a hand with this task?",
    "professional-to-casual_short_balanced": "Hey! Could you take a quick look at this and let me know what you think?",
    "professional-to-casual_short_assertive": "Please take care of this task as soon as possible. Let me know once it's done.",
    "professional-to-casual_detailed_mild": "Hey there! Hope you're doing great. I have a quick task that I could really use your expert help with. Whenever you have a free window in your schedule today, do you mind taking a peak and helping me sort it out? No rush, and thank you so much!",
    "professional-to-casual_detailed_balanced": "Hi! Here's a quick project we need to tackle together. Let's take a look at the details when you have a moment, and let's figure out the easiest way to split up the work so we can get it finished. Thanks a bunch!",
    "professional-to-casual_detailed_assertive": "Hey! I need you to dive into this task right away so we can get it wrapped up. Please check the requirements, get it sorted, and ping me the second it's complete. We've got a tight deadline so let's make it happen!"
  }
};

export const EMERGENCY_KEYWORDS: Record<string, string[]> = {
  boundary: ["stay late", "working late", "not staying", "after hours", "overtime", "tonight", "evening", "boundary", "sign off", "logging off", "clock out", "not working late"],
  meetings: ["pointless meeting", "useless meeting", "waste of time", "meeting feedback", "async", "asynchronously", "no meeting", "cancel meeting", "redundant meeting", "skip meeting", "another meeting"],
  instructions: ["ignored instructions", "missed guide", "did not read", "follow documentation", "not following", "redo this", "mistake in steps", "ignored steps", "wrong steps", "guidelines"],
  serious_error: ["massive mistake", "broke database", "sorry broke", "outage", "deleted database", "prod down", "production broke", "fatal error", "screwed up", "broken database", "broken app", "glitch", "crash"],
  pay_increase: ["pay raise", "salary increase", "deserve more", "compensation", "more money", "promotion", "underpaid", "salary review", "raise", "increase pay"],
  casual_followup: ["just checking", "follow up", "following up", "any update", "status check", "where are we", "poke", "checking in", "status update"],
  decline_invite: ["cant make it", "cannot attend", "decline invitation", "party", "social event", "happy hour", "not coming", "decline invite", "skip party"],
  deliverable_delay: ["running late", "need more time", "delay", "behind schedule", "extension", "not ready", "delayed", "need another day", "push back"],
  greetings: ["hello", "hi", "hey", "good morning", "how are you", "good afternoon", "greeting", "yo", "sup"],
  general_business: ["can you do this", "task", "project", "urgent", "work", "help", "please do", "need this done", "need help", "assign"]
};

/**
 * Matches raw input message against keywords and retrieves the best category match
 */
export function matchEmergencyCategory(message: string): string {
  const cleanMsg = message.toLowerCase().trim();
  let bestCategory = "general_business";
  let maxScore = 0;

  for (const [category, keywords] of Object.entries(EMERGENCY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (cleanMsg.includes(kw)) {
        score += 2; // Exact keyword substring match
      }
    }
    
    // Exact word matching bonus
    const words = cleanMsg.split(/\s+/);
    for (const kw of keywords) {
      if (words.includes(kw)) {
        score += 3;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  }

  // Fallback default triggers
  if (maxScore === 0) {
    if (cleanMsg.length < 15) {
      bestCategory = "greetings";
    } else {
      bestCategory = "general_business";
    }
  }

  return bestCategory;
}

/**
 * Evaluates refined response immediately from offline presets
 */
export function getRefinedEmergencyResponse(
  message: string,
  mode: string,
  length: string,
  intensity: string
): string {
  const category = matchEmergencyCategory(message);
  const key = `${mode}_${length}_${intensity}`;
  
  const options = EMERGENCY_DB[category] || EMERGENCY_DB["general_business"];
  return options[key] || options["casual-to-professional_short_balanced"];
}
