import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const urlSchema = z.object({ url: z.string().trim().min(1) });

export const generateVideoSummary = createServerFn({ method: "POST" })
  .validator(urlSchema)
  .handler(async ({ data }) => {
    const { generateVideoSummaryImpl } = await import("./video.functions.server");
    return await generateVideoSummaryImpl(data);
  });
