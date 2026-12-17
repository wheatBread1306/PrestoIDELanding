"""撮影に使うサンプルプロジェクトを作る。"""

import subprocess
from pathlib import Path

FILES = {
    "CMakeLists.txt": """cmake_minimum_required(VERSION 3.20)
project(orbit CXX)

set(CMAKE_CXX_STANDARD 20)

add_library(physics STATIC src/physics.cpp)
add_executable(orbit src/main.cpp)
target_link_libraries(orbit PRIVATE physics)
""",
    "src/vec2.h": """#pragma once
#include <cmath>

struct Vec2 {
    double x = 0.0;
    double y = 0.0;

    Vec2 operator+(Vec2 o) const { return {x + o.x, y + o.y}; }
    Vec2 operator-(Vec2 o) const { return {x - o.x, y - o.y}; }
    Vec2 operator*(double s) const { return {x * s, y * s}; }
    double length() const { return std::sqrt(x * x + y * y); }
};
""",
    "src/physics.h": """#pragma once
#include <span>
#include <string>
#include <vector>

#include "vec2.h"

struct Body {
    std::string name;
    double mass = 1.0;
    Vec2 position;
    Vec2 velocity;
};

// 全天体を dt 秒だけ進める
void step(std::span<Body> bodies, double dt);

double totalEnergy(std::span<const Body> bodies);
""",
    "src/physics.cpp": """#include "physics.h"

namespace {
constexpr double kGravity = 1.0;
constexpr double kSoftening = 1e-3;
}  // namespace

void step(std::span<Body> bodies, double dt) {
    for (auto& a : bodies) {
        Vec2 accel;
        for (const auto& b : bodies) {
            if (&a == &b) continue;
            const auto delta = b.position - a.position;
            const auto dist = delta.length() + kSoftening;
            accel = accel + delta * (kGravity * b.mass / (dist * dist * dist));
        }
        a.velocity = a.velocity + accel * dt;
    }
    for (auto& body : bodies) {
        body.position = body.position + body.velocity * dt;
    }
}

double totalEnergy(std::span<const Body> bodies) {
    double energy = 0.0;
    for (std::size_t i = 0; i < bodies.size(); ++i) {
        const auto speed = bodies[i].velocity.length();
        energy += 0.5 * bodies[i].mass * speed * speed;
        for (std::size_t j = i + 1; j < bodies.size(); ++j) {
            const auto dist = (bodies[j].position - bodies[i].position).length();
            energy -= kGravity * bodies[i].mass * bodies[j].mass / dist;
        }
    }
    return energy;
}
""",
    "src/main.cpp": """#include <algorithm>
#include <cstdio>
#include <vector>

#include "physics.h"

int main() {
    std::vector<Body> bodies{
        {"sun", 1000.0, {0.0, 0.0}, {0.0, 0.0}},
        {"earth", 1.0, {100.0, 0.0}, {0.0, 3.16}},
        {"mars", 0.5, {152.0, 0.0}, {0.0, 2.56}},
    };

    const auto initial = totalEnergy(bodies);
    for (int frame = 0; frame < 6000; ++frame) {
        step(bodies, 0.05);
    }

    const auto distance = [](const Body& b) { return b.position.length(); };
    auto farthest = std::ranges::max_element(bodies, {}, distance);
    const auto drift = (totalEnergy(bodies) - initial) / initial;

    for (const auto& body : bodies) {
        std::printf("%-6s x=%8.2f y=%8.2f\\n", body.name.c_str(), body.position.x, body.position.y);
    }
    std::printf("farthest: %s, energy drift: %.4f%%\\n", farthest->name.c_str(), drift * 100);
    return 0;
}
""",
    "web/package.json": """{
  "name": "orbit-viewer",
  "private": true,
  "type": "module",
  "scripts": { "start": "node viewer.js" }
}
""",
    "web/viewer.js": """import { createServer } from 'node:http';

const bodies = [
  { name: 'sun', radius: 18, color: '#f5c542' },
  { name: 'earth', radius: 8, color: '#4aa3ff' },
  { name: 'mars', radius: 6, color: '#e0673c' },
];

const circle = ({ radius, color }, i) =>
  `<circle cx="${60 + i * 90}" cy="60" r="${radius}" fill="${color}" />`;

createServer((req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(`<svg width="320" height="120">${bodies.map(circle).join('')}</svg>`);
}).listen(3000, () => console.log('http://localhost:3000'));
""",
    "README.md": """# orbit

小さな N 体シミュレーション。

- `src/` — C++20 の物理演算
- `web/` — Node.js のビューア
""",
    ".gitignore": "build/\nbuild-*/\nout/\n.cache/\n",
}


def git(folder, *args):
    subprocess.run(["git", "-C", str(folder), *args], check=True, capture_output=True)


def make_demo(folder):
    folder = Path(folder)
    for name, text in FILES.items():
        path = folder / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, "utf-8", newline="\n")
    # 利用者の名前が写らないように、このリポジトリだけの作者を使う
    git(folder, "init", "-b", "main")
    git(folder, "config", "user.name", "demo")
    git(folder, "config", "user.email", "demo@example.com")
    git(folder, "config", "core.autocrlf", "false")
    git(folder, "config", "commit.gpgsign", "false")
    git(folder, "add", ".")
    git(folder, "commit", "-m", "Add N-body simulation and viewer")
    return folder
