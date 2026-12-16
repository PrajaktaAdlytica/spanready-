function spanTeam(full = false) {
  const roles = [
    {
      "role": "Site coordination",
      "bio": "We follow each hold point from the site diary to the signed record and check which part of the structure it covers.",
      "photo": "portraits/site-coordination.webp"
    },
    {
      "role": "Instrumentation",
      "bio": "We trace channel labels across sensor schedules, drawings and readings to find where a label changed.",
      "photo": "portraits/instrumentation.webp"
    },
    {
      "role": "Review workflow",
      "bio": "We bring the original evidence into the review so the engineer can inspect a mismatch before making a decision.",
      "photo": "portraits/review-workflow.webp"
    }
  ]
  const heading = full ? 'h1' : 'h2'
  const subheading = full ? 'h2' : 'h3'
  return `<section class="people-study ${full ? 'people-page' : 'people-preview'}" aria-label="SpanReady team">
    <div class="people-wrap">
      <div class="people-heading">
        <p class="people-label">SpanReady team</p>
        <${heading}>Behind the field record</${heading}>
      </div>
      <div class="people-row">
        ${roles.map(({role, bio, photo}) => `
          <article>
            <div class="people-photo"><img src="${photo}" alt="" width="502" height="502" loading="lazy" decoding="async"></div>
            <div class="people-text">
              <${subheading}>${role}</${subheading}>
              ${full ? `<p>${bio}</p>` : ''}
            </div>
          </article>`).join('')}
      </div>
      <div class="people-tail">
        <small>Illustrative portraits</small>
        <a href="${full ? '#/demo' : '#/team'}">${full ? 'Review a hold point' : 'Explore the team'} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`
}
