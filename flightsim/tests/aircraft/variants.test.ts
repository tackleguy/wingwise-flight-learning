import { expect, it } from "vitest";
import { getAircraft } from "@/aircraft/catalog";
import { getLivery, LIVERIES } from "@/aircraft/liveries";
import { visualSpecFor } from "@/views/model-spec";
it.each(["m20m", "c172n", "c182cargo", "a319", "b737700"])("offers the %s aircraft variant with a real exterior asset", id => { expect(getAircraft(id).id).toBe(id); expect(visualSpecFor(id).fg).toBe(true); expect(visualSpecFor(id).url).toMatch(/^models\/fg\//); });
it("offers seven paint choices including original and distinct color schemes", () => { expect(LIVERIES).toHaveLength(7); expect(getLivery("coastal").color).not.toEqual(getLivery("rescue").color); expect(getLivery("unknown").id).toBe("original"); });