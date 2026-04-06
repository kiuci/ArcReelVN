import { describe, expect, it } from"vitest";
import type { ProjectChange } from"@/types";
import {
  formatGroupedDeferredText,
  formatGroupedNotificationText,
  groupChangesByType,
} from"./project-changes";

function makeChange(overrides: Partial<ProjectChange> = {}): ProjectChange {
  return {
    entity_type:"character",
    action:"created",
    entity_id:"Zhang San",
    label:"Nhân vật「Zhang San」",
    important: true,
    focus: null,
    ...overrides,
  };
}

describe("project-changes utils", () => {
  it("groups changes by entity_type and action", () => {
    const groups = groupChangesByType([
      makeChange({ entity_id:"Zhang San", label:"Nhân vật「Zhang San」" }),
      makeChange({ entity_id:"Li Si", label:"Nhân vật「Li Si」" }),
      makeChange({
        entity_type:"clue",
        entity_id:"Ngoc Boi",
        label:"Manh mối「Ngoc Boi」",
      }),
      makeChange({
        entity_type:"character",
        action:"updated",
        entity_id:"Wang Wu",
        label:"Nhân vật「Wang Wu」",
      }),
    ]);

    expect(groups).toHaveLength(3);
    expect(groups[0]).toMatchObject({
      key:"character:created",
      changes: [expect.objectContaining({ entity_id:"Zhang San" }), expect.objectContaining({ entity_id:"Li Si" })],
    });
    expect(groups[1].key).toBe("clue:created");
    expect(groups[2].key).toBe("character:updated");
  });

  it("formats grouped notification text and truncates long lists", () => {
    const [singleGroup] = groupChangesByType([
      makeChange({ entity_id:"Zhang San", label:"Nhân vật「Zhang San」" }),
    ]);
    expect(formatGroupedNotificationText(singleGroup)).toBe("Nhân vật「Zhang San」 đã được tạo");

    const [grouped] = groupChangesByType([
      makeChange({ entity_id:"Zhang San", label:"Nhân vật「Zhang San」" }),
      makeChange({ entity_id:"Li Si", label:"Nhân vật「Li Si」" }),
      makeChange({ entity_id:"Wang Wu", label:"Nhân vật「Wang Wu」" }),
      makeChange({ entity_id:"Zhao Liu", label:"Nhân vật「Zhao Liu」" }),
      makeChange({ entity_id:"Qian Qi", label:"Nhân vật「Qian Qi」" }),
      makeChange({ entity_id:"Sun Ba", label:"Nhân vật「Sun Ba」" }),
    ]);

    expect(formatGroupedNotificationText(grouped)).toBe("Đã thêm 6 Nhân vật: Zhang San, Li Si, Wang Wu, Zhao Liu, Qian Qi…v.v",
    );
    expect(formatGroupedDeferredText(grouped)).toBe("AI vừa thêm 6 Nhân vật: Zhang San, Li Si, Wang Wu, Zhao Liu, Qian Qi…v.v, bấm để xem",
    );
  });
});
