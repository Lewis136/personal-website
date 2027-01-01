(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const rows = Array.from(document.querySelectorAll('.sample'));
  // Use the displayed score table as the single source of chart data.
  const scores = Array.from(document.querySelectorAll('.numbers tbody tr'), tr =>
    Array.from(tr.querySelectorAll('td'), td => td.textContent));
  const choices = $('#choices');
  const redraw = () => {
    const col = Number(choices.querySelector(':checked').value);
    const n = [125, 124, 124, 123][col];
    let blendWins = 0;
    rows.forEach((row,i) => {
      const label = scores[i][col];
      const value = Number(label.replace('−','-'));
      const bar = row.querySelector('i');
      if (value < 0) blendWins++;
      bar.classList.toggle('left', value < 0);
      bar.style.width = Math.abs(value) / 0.005 * 100 + '%';
      row.querySelector('output').textContent = label;
    });
    $('#winner').textContent = blendWins === rows.length ? 'Blend wins all four runs.' :
      blendWins === 0 ? 'Reference wins all four runs.' : 'Blend wins ' + blendWins + ' runs.';
    const captions = [
      'The blend has a higher error in every run.',
      'Leaving out sale 524 alone keeps the reference ahead.',
      'Leaving out sale 1299 alone keeps the reference ahead.',
      'Leaving out the pair reverses every ranking.'
    ];
    $('#explanation').textContent = n + ' sales scored. ' + captions[col];
  };
  choices.addEventListener('change',redraw);
  choices.hidden = false;
  const metrics = $('#metrics');
  const mse = $('#finding').textContent;
  const mae = 'Under mean absolute error, 60 of 72 comparisons had a consistent winner. In 56 of those 60, reversing all five rankings with the same cases took more cases than reversing the hardest run alone.';
  function showMetric() {
    const metric = metrics.querySelector(':checked').value;
    document.querySelectorAll('.tasks tbody tr').forEach(row => {
      const [pairs,percentage] = row.dataset[metric].split(' ');
      row.cells[1].textContent = pairs + '/6';
      row.querySelector('i').style.width = Number(percentage) / 60 * 100 + '%';
      row.querySelector('span').textContent = percentage + '%';
    });
    $('.tasks caption').textContent = $('#finding').textContent = metric === 'mse' ? mse : mae;
  }
  metrics.addEventListener('change',showMetric);
  metrics.hidden = false;
  window.addEventListener('pageshow', () => { redraw(); showMetric(); });
  const copy = $('#copy');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const code = $('#bibtex');
    try {
      await navigator.clipboard.writeText(code.textContent);
      $('#copied').textContent = 'BibTeX copied.';
    } catch {
      $('#bib').open = true;
      code.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      $('#copied').textContent = 'Citation selected. Use your device’s Copy command.';
    }
  });
})();
