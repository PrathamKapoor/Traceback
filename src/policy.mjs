export const DAY=86400000
export const formats={worked:'Worked example',explain:'Explain a step'}
export function counts(rounds) {
  const arms={worked:[1,1],explain:[1,1]}
  for(const row of rounds) {
    if(row.review?.status==='answered' && row.review.at>=row.due && row.assignment)
      arms[row.assignment.shown][row.review.correct?0:1]++
  }
  return arms
}

// For positive integer shapes, the a-th order statistic among a+b-1
// uniforms has the Beta(a,b) distribution.
function beta([a,b],rng){
  return Array.from({length:a+b-1},()=>rng()).sort((x,y)=>x-y)[a-1]
}
export function allocate(rounds,pilot=false,rng=Math.random) {
  const arms=counts(rounds)
  const draws={worked:beta(arms.worked,rng),explain:beta(arms.explain,rng)}
  const suggestion=draws.worked>=draws.explain?'worked':'explain'
  const shown=pilot?(rng()<.5?'worked':'explain'):suggestion
  return {arms,draws,suggestion,shown,pilot}
}
export function finalise(row,response,at) {
  if(!row.assignment || !row.due || at<row.due || row.review) return false
  row.review=response?{...response,at,status:'answered'}:{at,status:'skipped'}
  return true
}
