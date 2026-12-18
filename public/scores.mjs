import {targets} from './writing-formats.mjs'

// Practice estimates only. IELTS publishes approximate anchors at 15, 23,
// 30 and 35 out of 40. The intermediate thresholds are local estimates.
const readingThresholds = [0,1,2,3,4,5,6,8,10,13,15,19,23,27,30,33,35,37,39]

export function readingBand(exam, correct, total) {
  if (!Number.isInteger(total) || total < 1 || !Number.isInteger(correct) ||
      correct < 0 || correct > total) throw new RangeError('Invalid reading result')
  const ratio = correct / total
  // ETS uses adaptive scoring. Luma only knows the fraction correct.
  if (exam === 'TOEFL') return 1 + Math.round(ratio * 10) / 2
  const equivalent = Math.round(ratio * 40)
  return readingThresholds.findLastIndex(min => equivalent >= min) / 2
}

export function recentReading(catalog, attempts, exam, level) {
  const eligible = new Set(catalog.filter(r=>r.exam===exam && r.level===level).map(r=>r.id))
  let correct = 0
  let total = 0
  // Use the last completed attempt per passage, up to eight different texts.
  const newest = attempts.filter(a=>a.finished).sort((a,b)=>b.finished-a.finished || b.id-a.id)
  for (const attempt of newest) {
    if (!eligible.delete(attempt.rid)) continue
    correct += attempt.score
    total += 5
    if (total === 40) break
  }
  return total ? {correct,total,band:readingBand(exam,correct,total)} : null
}

export const maximum = exam => exam === 'IELTS' ? 9 : 6

// Discount exact runs of at least eight words copied from the task or
// repeated in the response. Overlapping matches count only once.
function originalFraction(tokens, promptTokens) {
  if (!tokens.length) return 0
  const size = 8
  const seen = new Set()
  for (let i=0; i+size<=promptTokens.length; i++) {
    seen.add(promptTokens.slice(i,i+size).join(' '))
  }
  let copied = 0, end = 0
  for (let i=0; i+size<=tokens.length; i++) {
    const phrase = tokens.slice(i,i+size).join(' ')
    if (seen.has(phrase)) {
      copied += i+size-Math.max(i,end)
      end = i+size
    } else seen.add(phrase)
  }
  return 1 - copied/tokens.length
}

export function writingBand(prompt, version, issues) {
  const {body, feedback, words} = version
  const passed = feedback.filter(item=>item.status==='ok').length
  if (prompt.kind === 'sentence') return passed ? 6 : 1
  const tokens = body.toLowerCase().match(/[a-z]+/g) || []
  const promptTokens = prompt.prompt.toLowerCase().match(/[a-z]+/g) || []
  const target = targets[prompt.kind]
  const length = Math.min(1,words*originalFraction(tokens,promptTokens)/target)
  const variety = Math.min(1,new Set(tokens).size/(target*0.48))
  const checks = passed / Math.max(1,feedback.length)
  const control = Math.max(0,1 - issues.length*25/Math.max(1,words))
  const sentences = body.split(/[.!?]+/).filter(line=>/[a-z]/i.test(line))
  const structure = Math.min(1,sentences.length / (target/24))
  const promptWords = new Set(promptTokens)
  const original = tokens.filter(word=>!promptWords.has(word))
  const coverage = Math.min(1,new Set(original).size/(target*0.2))
  const quality = 0.45*checks + 0.2*variety + 0.2*control + 0.15*structure
  const ratio = quality * Math.min(length,coverage)
  const floor = prompt.exam==='IELTS' ? 0 : 1
  const estimate = floor + Math.round(ratio*(maximum(prompt.exam)-floor)*2)/2
  return coverage > 0 ? Math.max(1,estimate) : floor
}
