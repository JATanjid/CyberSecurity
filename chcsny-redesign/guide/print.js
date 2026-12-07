const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + require('path').join(__dirname, 'guide.html') + '', { waitUntil: 'networkidle' });
  await p.pdf({
    path: process.argv[2], format: 'Letter', printBackground: true, displayHeaderFooter: true,
    margin: { top: '0.7in', bottom: '0.75in', left: '0.7in', right: '0.7in' },
    headerTemplate: '<div style="font-size:7px;color:#8a8fae;width:100%;padding:0 0.7in;font-family:Helvetica,Arial;display:flex;justify-content:space-between"><span>CHCS Staff Portal · Features Introduction for Administrators</span><span>Complete Home Care Services, Inc.</span></div>',
    footerTemplate: '<div style="font-size:7.5px;color:#8a8fae;width:100%;padding:0 0.7in;font-family:Helvetica,Arial;display:flex;justify-content:space-between"><span>chcsny.com/portal · Version 2.4</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>'
  });
  await b.close();
})();
