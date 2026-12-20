// Edit one convention at a time. Every control is expanded again when its panel opens.
import { macros, CONVENTIONS } from "/ui/controls/builders/conventions.js";
import { saveMacro } from "/ui/settings.js";

export function runPattern() {
  const panel=document.getElementById("text");
  panel.replaceChildren();
  const title=document.createElement("h2");
  title.textContent="Control Macro Defaults";
  panel.append(title);
  for (const name of macros) {
    const form=document.createElement("form");
    form.style.cssText="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px;border-bottom:1px solid #ddd";
    const heading=document.createElement("strong");
    heading.style.width="105px";
    heading.textContent=name;
    form.append(heading);
    const fields={};
    for (const key of ["min","max","step","default"]) {
      if (!(key in CONVENTIONS[name])) continue;
      const field=fields[key]=document.createElement("input");
      field.type=name==="color"?"color":"number";
      field.step="any";
      field.required=true;
      field.style.width="80px";
      field.value=CONVENTIONS[name][key];
      const label=document.createElement("label");
      label.append(key+" ",field);
      form.append(label);
    }
    const status=document.createElement("output");
    for (const action of ["Apply","Reset"]) {
      const button=document.createElement("button");
      button.type="submit";
      button.textContent=action;
      button.formNoValidate=action==="Reset";
      form.append(button);
    }
    form.onsubmit=async event=>{
      event.preventDefault();
      const values={};
      if (!event.submitter?.formNoValidate) for (const [key,input] of Object.entries(fields))
        values[key]=name==="color"?input.value:input.valueAsNumber;
      try {
        await saveMacro(name,values);
        for (const [key,input] of Object.entries(fields)) input.value=CONVENTIONS[name][key];
        status.textContent="Saved";
      } catch (error) {status.textContent=error.message;}
    };
    form.append(status);
    panel.append(form);
  }
}
