import { Workbook } from "@oai/artifact-tool";

const workbook = Workbook.create();
const sheet = workbook.worksheets.add("Sheet1");
sheet.getRange("A1").values = [["Preview"]];
const rendered = await workbook.render({ sheetName: "Sheet1", range: "A1:B2", scale: 1 });
console.log(rendered.constructor.name);
console.log(Object.keys(rendered));
console.log(rendered);
