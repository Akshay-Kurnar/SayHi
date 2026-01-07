const { maleQueue, femaleQueue } = require("./queues");
const { MAX_AGE_GAP } = require("./config");

function findMatch(user) {
  const targetQueue = user.gender === "male" ? femaleQueue : maleQueue;
  
  for (let i = 0; i < targetQueue.length; i++) {
    const partner = targetQueue[i];
    
    const ageOk =
      Math.abs(partner.age - user.age) <= MAX_AGE_GAP &&
      ((user.gender === "male" && user.age > partner.age) ||
        (user.gender === "female" && partner.age > user.age));
    
    if (ageOk) {
      targetQueue.splice(i, 1);
      return partner;
    }
  }
  return null;
}

module.exports = { findMatch };