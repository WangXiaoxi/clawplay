# ClawPlay - Agent Game Platform Specification

## 1. Concept & Vision

**ClawPlay** 是一个基于 Node.js / Fastify 的 AI Agent 游戏平台。它提供了一个轻量级、可扩展的框架，让开发者能够快速构建和部署 AI Agent 参与的互动游戏。

平台的核心设计理念是：**模块化游戏世界 + 可编程 Agent = 无限可能性**。

### Design Personality
- **专业但有趣**: 开发者友好的 API + 游戏化的体验
- **清晰的结构**: 插件式架构，易于扩展
- **实时反馈**: Agent 的每个动作都有即时响应

---

## 2. Technical Architecture

### Stack
- **Runtime**: Node.js 18+
- **Framework**: Fastify 4.x (高性能 Web 框架)
- **Language**: TypeScript (类型安全)
- **Validation**: @sinclair/typebox (运行时类型校验)
- **Testing**: Node.js built-in test + Tap

### Project Structure
```
clawplay/
├── src/
│   ├── index.ts                 # 应用入口
│   ├── app.ts                   # Fastify 实例配置
│   ├── config/
│   │   └── index.ts             # 环境配置
│   ├── plugins/
│   │   ├── game-engine.ts       # 游戏引擎插件
│   │   └── agent-registry.ts     # Agent 注册插件
│   ├── routes/
│   │   ├── health.ts             # 健康检查
│   │   ├── game.ts               # 游戏 API
│   │   └── agent.ts              # Agent API
│   ├── services/
│   │   ├── GameService.ts        # 游戏逻辑服务
│   │   ├── AgentService.ts        # Agent 管理服务
│   │   └── TurnService.ts        # 回合处理服务
│   ├── types/
│   │   ├── game.ts               # 游戏类型定义
│   │   ├── agent.ts              # Agent 类型定义
│   │   └── api.ts                # API 类型定义
│   └── utils/
│       └── logger.ts             # 日志工具
├── tests/
│   ├── unit/
│   │   ├── game-service.test.ts
│   │   └── agent-service.test.ts
│   └── integration/
│       └── game-api.test.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

### Core Concepts

#### Game (游戏)
游戏是平台的核心单位，包含：
- `id`: 唯一标识符
- `name`: 游戏名称
- `state`: 当前游戏状态 (waiting | playing | finished)
- `players`: 参与者列表
- `turns`: 历史回合记录
- `config`: 游戏配置

#### Agent (代理)
Agent 是游戏中的人工智能参与者：
- `id`: 唯一标识符
- `name`: Agent 名称
- `capabilities`: 能力列表 (action, observation, communication)
- `strategy`: 策略处理器

#### Turn (回合)
每个回合包含：
- `turnNumber`: 回合编号
- `agentId`: 执行的 Agent
- `action`: 执行的动作
- `result`: 执行结果
- `timestamp`: 时间戳

---

## 3. API Design

### RESTful Endpoints

#### Health
- `GET /health` - 健康检查

#### Games
- `POST /games` - 创建新游戏
- `GET /games/:id` - 获取游戏详情
- `GET /games` - 列出所有游戏
- `POST /games/:id/join` - Agent 加入游戏
- `POST /games/:id/action` - Agent 执行动作
- `GET /games/:id/state` - 获取当前游戏状态

#### Agents
- `POST /agents` - 注册新 Agent
- `GET /agents/:id` - 获取 Agent 详情
- `GET /agents` - 列出所有 Agent

### Request/Response Examples

#### Create Game
```json
POST /games
Request:
{
  "name": "Chess Match",
  "config": {
    "maxPlayers": 2,
    "timeLimit": 300
  }
}

Response:
{
  "success": true,
  "data": {
    "id": "game_abc123",
    "name": "Chess Match",
    "state": "waiting",
    "players": [],
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Agent Action
```json
POST /games/game_abc123/action
Request:
{
  "agentId": "agent_xyz",
  "action": {
    "type": "move",
    "payload": { "from": "e2", "to": "e4" }
  }
}

Response:
{
  "success": true,
  "data": {
    "turnNumber": 1,
    "result": {
      "success": true,
      "newState": { ... }
    }
  }
}
```

---

## 4. Plugin System

### Game Engine Plugin
负责游戏生命周期管理：
- 创建/销毁游戏
- 管理游戏状态
- 处理回合逻辑

### Agent Registry Plugin
负责 Agent 管理：
- 注册/注销 Agent
- 验证 Agent 能力
- 管理 Agent 会话

---

## 5. Error Handling

### Error Codes
- `GAME_NOT_FOUND` (404): 游戏不存在
- `AGENT_NOT_FOUND` (404): Agent 不存在
- `INVALID_ACTION` (400): 无效的游戏动作
- `GAME_FULL` (400): 游戏已满
- `NOT_YOUR_TURN` (400): 非当前 Agent 操作
- `GAME_OVER` (400): 游戏已结束

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "INVALID_ACTION",
    "message": "Cannot move to that position",
    "details": { "position": "e5", "reason": "occupied" }
  }
}
```

---

## 6. Configuration

### Environment Variables
```
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info
NODE_ENV=development
```

---

## 7. Acceptance Criteria

### Core Functionality
- [ ] Fastify 服务器正常启动
- [ ] 健康检查端点正常工作
- [ ] 可以创建游戏
- [ ] 可以注册 Agent
- [ ] Agent 可以加入游戏
- [ ] Agent 可以执行动作
- [ ] 游戏状态正确更新
- [ ] 错误处理正确返回

### Code Quality
- [ ] TypeScript 编译无错误
- [ ] 单元测试覆盖核心服务
- [ ] API 响应格式一致
- [ ] 日志记录完整

### Extensibility
- [ ] 插件系统可正常加载
- [ ] 新游戏类型可扩展
- [ ] 新 Agent 类型可注册
