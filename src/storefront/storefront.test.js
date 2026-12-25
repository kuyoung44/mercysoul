import test from "node:test";
import assert from "node:assert/strict";
import { buildProjectRequest, formatProjectRequest } from "../../public/storefront.js";

test("requires name, contact, service and project details", () => {
  assert.equal(buildProjectRequest({}).ok, false);
  assert.equal(buildProjectRequest({name:"A",contact:"B",service:"C",details:"D"}).ok, true);
});
test("trims and bounds customer-provided fields", () => {
  const result=buildProjectRequest({name:"  Mercy  ",contact:" phone ",service:"Website",details:"Need a site",budget:"",deadline:""});
  assert.equal(result.value.name,"Mercy");
  assert.equal(result.value.budget,"Not specified");
  assert.equal(result.value.deadline,"Flexible / to be discussed");
});
test("formats a request without pretending it was submitted or accepted", () => {
  const request=buildProjectRequest({name:"Ada",contact:"ada@example.com",service:"Business website",details:"A portfolio site"}).value;
  const text=formatProjectRequest(request);
  assert.match(text,/Prepared locally — not submitted/);
  assert.match(text,/not a contract, accepted order, invoice or payment confirmation/);
});
