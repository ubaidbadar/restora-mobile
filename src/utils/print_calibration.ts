import { z } from 'zod';

const distance = (limit: number) => z.coerce.number().min(0, 'Use 0 or more').max(limit, 'Maximum ' + limit + ' mm').multipleOf(0.1, 'Use one decimal place');
const margins = z.object({ top: distance(10), bottom: distance(10), left: distance(8), right: distance(8) });
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const schema = z.object({ margins: margins.default(zero), darkerText: z.boolean().default(true) });

const calibration = {
  schema,
  defaults: schema.parse({}),
  apply(html: string, value: z.infer<typeof schema>) {
    const { top, bottom, left, right } = value.margins;
    const ink = value.darkerText ? 'body,body *{color:#000!important} .cancel-banner,.status-pill--updated,.diff-tag--add,.diff-tag--add *{color:#fff!important;background:#000!important}' : '';
    const css = '<style>body{box-sizing:border-box!important;padding:' + [top, right, bottom, left].join('mm ') + 'mm!important}' + ink + '</style>';
    return html.replace('</head>', css + '</head>');
  },
};
export default calibration;
