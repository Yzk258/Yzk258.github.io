import type { ModelOptions } from "oh-my-live2d";

/**
 * Live2D 看板娘模型列表。
 *
 * 想换成自己的自定义造型时：
 *   1. 把模型文件夹放到 public/live2d/<角色名>/ 下
 *   2. 在下面数组里新增或替换一项，path 写成 "/live2d/<角色名>/<文件名>.model3.json"
 *   3. 同一角色有多套服装时，path 可写成字符串数组以支持换装切换
 */
export const LIVE2D_MODELS: ModelOptions[] = [
  {
    name: "hk416",
    path: "https://model.oml2d.com/HK416-1-normal/model.json",
    position: [0, 50],
    scale: 0.06,
    stageStyle: {
      width: 260,
      height: 340,
    },
  },
  {
    name: "cat-black",
    path: "https://model.oml2d.com/cat-black/model.json",
    position: [0, 20],
    scale: 0.14,
    stageStyle: {
      width: 240,
      height: 280,
    },
  },
];
