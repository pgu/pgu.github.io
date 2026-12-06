// Qlik / Talend certifications, from the public Credly profile https://www.credly.com/users/pascal-guilcher
// (the three "Explorer" foundational badges are left out on purpose). Images are local copies, © Qlik.
window.BADGES = [
  { id: "talend-data-integration-administrator-practitioner", name: "Talend Data Integration Administrator Practitioner", level: "Intermediate", date: "2023-08-01", url: "https://www.credly.com/badges/ac747120-51e6-49ca-a95a-2a0b4972aa36/public_url" },
  { id: "qlik-sense-data-architect-qualification", name: "Qlik Sense Data Architect Qualification", level: "Foundational", date: "2023-06-16", url: "https://www.credly.com/badges/cd0cabd7-71ed-434b-bb6f-dcafd8a22a74/public_url" },
  { id: "qlik-sense-business-analyst-qualification", name: "Qlik Sense Business Analyst Qualification", level: "Foundational", date: "2023-06-13", url: "https://www.credly.com/badges/9841afc8-e3c3-4b9d-a35e-e8f2c9cb022e/public_url" },
  { id: "talend-cloud-administrator-practitioner", name: "Talend Cloud Administrator Practitioner", level: "Intermediate", date: "2023-05-11", url: "https://www.credly.com/badges/67598b01-4a7e-4a6f-b608-a3f18fdd14e0/public_url" },
  { id: "talend-studio-for-big-data-practitioner", name: "Talend Studio for Big Data Practitioner", level: "Intermediate", date: "2023-05-10", url: "https://www.credly.com/badges/77ab5a1d-0790-4138-b338-50807f0afe9b/public_url" },
  { id: "talend-studio-for-data-integration-practitioner", name: "Talend Studio for Data Integration Practitioner", level: "Intermediate", date: "2023-04-21", url: "https://www.credly.com/badges/95964dd0-f047-4b08-8596-d91cd01f783a/public_url" },
  { id: "talend-data-quality-practitioner", name: "Talend Data Quality Practitioner", level: "Intermediate", date: "2023-04-07", url: "https://www.credly.com/badges/5867ceaf-ac8e-4991-b811-2a04020e453a/public_url" },
  { id: "talend-api-services-developer-practitioner", name: "Talend API Services Developer Practitioner", level: "Intermediate", date: "2023-03-23", url: "https://www.credly.com/badges/ae411272-f5ba-40d2-90df-18de5b53ea3c/public_url" },
  { id: "talend-data-catalog-implementer-practitioner", name: "Talend Data Catalog Implementer Practitioner", level: "Intermediate", date: "2023-03-23", url: "https://www.credly.com/badges/d3008c59-f534-498b-b2a0-65250dcc0909/public_url" },
];

// Other certifications. Each entry has two pictures shown one after the other in the lightbox: an introduction
// (the programme content, or the badge) first, then the resulting certificate. Images are local copies.
(function () {
  var IMG = 'pictures/certifs/';
  function pair(id, org, title, intro, cert) {
    return { id: id, org: org, title: title, pictures: [
      { src: IMG + id + '-intro.jpg', title: org + ' · ' + title + ' — ' + intro },
      { src: IMG + id + '.jpg', title: org + ' · ' + title + ' — ' + cert }] };
  }
  window.CERTS = {
    ux: [pair('nng', 'Nielsen Norman Group', 'UX Certified', 'the badge', 'certificate in User Experience (June 2023)')],
    bs: [
      pair('berkeley-scp', 'UC Berkeley Executive Education', 'Structuring Complex Projects', 'programme content', 'certificate'),
      pair('columbia-cmc', 'Columbia Business School', 'Capitalizing on Macroeconomic Change', 'programme content', 'certificate'),
      pair('columbia-sbo', 'Columbia Business School', 'Seizing Breakthrough Opportunities', 'programme content', 'certificate'),
      pair('darden-eydf', 'UVA Darden', 'Expanding Your Data Fluency', 'programme content', 'certificate'),
      pair('duke-ctpw', 'Duke Corporate Education', 'Connecting Team Purpose with Work', 'programme content', 'certificate'),
      pair('execonline-img', 'ExecOnline', 'Implementing Metrics for Growth', 'programme content', 'certificate'),
      pair('imd-eodc', 'IMD', 'Enhancing Organizational Data Capabilities', 'programme content', 'certificate'),
      pair('ivey-cedt', 'Ivey Business School', 'Collaborating Effectively with Data Teams', 'programme content', 'certificate'),
      pair('mit-tlt', 'MIT Management Executive Education', 'Thinking Like a Technologist', 'programme content', 'certificate'),
      pair('stanford-ldp', 'Stanford Graduate School of Business', 'Leveraging Different Perspectives', 'programme content', 'certificate'),
      pair('wharton-des', 'Wharton', 'Designing Effective Surveys', 'programme content', 'certificate'),
      pair('wharton-lmlb', 'Wharton', 'Leveraging Machine Learning for Business', 'programme content', 'certificate'),
      pair('wharton-mff', 'Wharton', 'Mastering Finance Fundamentals', 'programme content', 'certificate'),
      pair('wharton-qmf', 'Wharton', 'Quantitative Modeling Fundamentals', 'programme content', 'certificate'),
      pair('wharton-stcce', 'Wharton', 'Selling Through Customer Centricity', 'programme content', 'certificate'),
      pair('wharton-ucn', 'Wharton', 'Understanding Customer Needs', 'programme content', 'certificate'),
      pair('yale-scdm', 'Yale School of Management', 'Simplifying Complex Decision-Making', 'programme content', 'certificate')
    ]
  };
})();
