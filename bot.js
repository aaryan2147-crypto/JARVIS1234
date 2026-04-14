require('dotenv').config()

const mineflayer = require('mineflayer')
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')
const fetch = require('node-fetch')

const OPENAI_API_KEY = process.env.OPENAI_API_KEY

function startBot() {

  const bot = mineflayer.createBot({
    host: 'mudminnow.aternos.host',
    port: 13819,
    username: 'JarvisBot'
  })

  bot.loadPlugin(pathfinder)

  bot.on('spawn', () => {
    console.log("🤖 JARVIS ONLINE")

    const mcData = require('minecraft-data')(bot.version)
    const defaultMove = new Movements(bot, mcData)
    bot.pathfinder.setMovements(defaultMove)

    // 👣 Random movement
    setInterval(() => {
      try {
        const x = bot.entity.position.x + (Math.random() * 10 - 5)
        const y = bot.entity.position.y
        const z = bot.entity.position.z + (Math.random() * 10 - 5)

        bot.pathfinder.setGoal(new goals.GoalBlock(x, y, z))
      } catch {}
    }, random(8000, 15000))
  })

  // 💬 ONLY @ JARVIS REPLY
  bot.on('chat', async (username, message) => {
    if (username === bot.username) return

    const msg = message.toLowerCase()

    if (!msg.includes('@jarvis')) return

    try {
      const cleanMsg = message.replace(/@jarvis/gi, '').trim()

      if (!cleanMsg) {
        bot.chat(`${username}, bol kya kaam hai 😎`)
        return
      }

      const reply = await getAIResponse(cleanMsg)

      bot.chat(`${username}, ${reply.slice(0, 100)}`)
    } catch {
      bot.chat(`${username}, thoda error aa gaya 😅`)
    }
  })

  async function getAIResponse(msg) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: msg }]
      })
    })

    const data = await res.json()
    return data.choices[0].message.content
  }

  bot.on('end', () => {
    console.log("❌ Reconnecting...")
    setTimeout(startBot, 5000)
  })

  bot.on('error', err => console.log(err))
}

function random(min, max) {
  return Math.floor(Math.random() * (max - min) + min)
}

startBot()