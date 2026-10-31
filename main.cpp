// Zonefall: self-contained Windows C++17 survival shooter.
#define UNICODE
#define _UNICODE
#define NOMINMAX
#include <algorithm>
#include <iterator>
#include <windows.h>
using std::min;
using std::max;
#include <gdiplus.h>
#include <cmath>
#include <memory>
#include <random>
#include <string>
#include <vector>
#include <cstdio>
#pragma comment(lib,"gdiplus.lib")
#pragma comment(lib,"user32.lib")
#pragma comment(lib,"gdi32.lib")
using namespace Gdiplus;
constexpr float VW=1280, VH=800, WORLD=2400, PI=3.14159265f;
struct Vec {float x=0,y=0;};
struct Wall {float x,y,w,h;};
struct Actor {float x=1200,y=1200,hp=100,angle=0,cd=0,phase=0;};
struct Bullet {float x,y,vx,vy,life;bool enemy;};
struct Pickup {float x,y;bool med;};
struct Particle {float x,y,vx,vy,life;};
enum class Mode {Menu,Playing,Paused,Won,Lost};
std::mt19937 rng(std::random_device{}());
float Rand(float a,float b){return std::uniform_real_distribution<float>(a,b)(rng);}
float Distance(float x,float y,float a,float b){return std::hypot(x-a,y-b);}
Actor player;
std::vector<Actor> enemies;
std::vector<Wall> walls;
std::vector<Bullet> bullets;
std::vector<Pickup> loot;
std::vector<Particle> particles;
std::unique_ptr<Image> playerImage,enemyImage;
Mode mode=Mode::Menu;
bool keys[256]{},mouseDown=false;
Vec mouse{VW/2,VH/2};
int mag=30,reserveAmmo=180,medkits=2,kills=0;
float elapsed=0,zoneRadius=1650,reloadTime=0,stamina=100,toastTime=0;
std::wstring toast;
HWND windowHandle=nullptr;
void Message(const std::wstring& t){toast=t;toastTime=2.5f;}
bool Free(float x,float y,float radius=16){
 if(x<radius||y<radius||x>WORLD-radius||y>WORLD-radius)return false;
 for(const auto& w:walls)if(x>w.x-radius&&x<w.x+w.w+radius&&y>w.y-radius&&y<w.y+w.h+radius)return false;
 return true;
}
bool Blocked(float x,float y){for(auto& w:walls)if(x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h)return true;return false;}
bool LineBlocked(const Actor& a,const Actor& b){int n=std::max(1,(int)std::ceil(Distance(a.x,a.y,b.x,b.y)/12));for(int i=1;i<=n;i++)if(Blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return true;return false;}
Vec Spawn(float away=0){for(int i=0;i<1000;i++){Vec p{Rand(100,2300),Rand(100,2300)};if(Free(p.x,p.y,22)&&Distance(p.x,p.y,1200,1200)>away)return p;}return {1200,1200};}
void Move(Actor& a,float dx,float dy){float x=std::clamp(a.x+dx,16.f,WORLD-16),y=std::clamp(a.y+dy,16.f,WORLD-16);if(Free(x,a.y))a.x=x;if(Free(a.x,y))a.y=y;}
void Begin(){
 walls.clear();enemies.clear();bullets.clear();loot.clear();particles.clear();
 for(float y=340;y<2200;y+=420)for(float x=300;x<2200;x+=430){if(Distance(x,y,1200,1200)<220)continue;walls.push_back({x+Rand(-50,50),y+Rand(-50,50),Rand(100,170),Rand(80,150)});}
 player=Actor{};mag=30;reserveAmmo=180;medkits=2;kills=0;elapsed=0;zoneRadius=1650;reloadTime=0;stamina=100;
 for(int i=0;i<15;i++){auto p=Spawn(380);Actor a;a.x=p.x;a.y=p.y;a.hp=65;a.cd=Rand(.5f,2);a.phase=Rand(0,7);enemies.push_back(a);}
 for(int i=0;i<22;i++){auto p=Spawn();loot.push_back({p.x,p.y,i%3==0});}
 std::fill(std::begin(keys),std::end(keys),false);mouseDown=false;mode=Mode::Playing;Message(L"Stay inside the blue perimeter.");
}
void Reload(){if(reloadTime>0||mag==30||reserveAmmo<=0)return;reloadTime=1.4f;Message(L"Reloading...");}
void Heal(){if(player.hp>=100||medkits<=0)return;medkits--;player.hp=std::min(100.f,player.hp+45);Message(L"+45 health");}
void Fire(const Actor& a,bool enemy){float angle=a.angle+Rand(enemy?-.13f:-.025f,enemy?.13f:.025f);bullets.push_back({a.x+std::cos(angle)*23,a.y+std::sin(angle)*23,std::cos(angle)*850,std::sin(angle)*850,.95f,enemy});}
void Burst(float x,float y){for(int i=0;i<8;i++)particles.push_back({x,y,Rand(-90,90),Rand(-90,90),Rand(.15f,.4f)});}
void Update(float dt){
 if(mode!=Mode::Playing)return;
 elapsed+=dt;zoneRadius=1650-1450*std::min(elapsed/180,1.f);toastTime-=dt;player.cd-=dt;
 if(reloadTime>0){reloadTime-=dt;if(reloadTime<=0){int n=std::min(30-mag,reserveAmmo);mag+=n;reserveAmmo-=n;}}
 float dx=(keys['D']||keys[VK_RIGHT]?1.f:0)-(keys['A']||keys[VK_LEFT]?1.f:0);
 float dy=(keys['S']||keys[VK_DOWN]?1.f:0)-(keys['W']||keys[VK_UP]?1.f:0);
 float len=std::hypot(dx,dy);bool sprint=keys[VK_SHIFT]&&stamina>1&&len>0;float speed=sprint?285.f:200.f;
 stamina=std::clamp(stamina+(sprint?-32:22)*dt,0.f,100.f);
 if(len>0)Move(player,dx/len*speed*dt,dy/len*speed*dt);
 player.angle=std::atan2(mouse.y-VH/2,mouse.x-VW/2);
 if(mouseDown&&player.cd<=0&&reloadTime<=0){if(mag>0){Fire(player,false);mag--;player.cd=.115f;}else Reload();}
 if(Distance(player.x,player.y,1200,1200)>zoneRadius)player.hp-=9*dt;
 for(auto& e:enemies){
  e.cd-=dt;e.angle=std::atan2(player.y-e.y,player.x-e.x);float d=Distance(e.x,e.y,player.x,player.y),a=e.angle,sp=105;
  if(Distance(e.x,e.y,1200,1200)>zoneRadius){a=std::atan2(1200-e.y,1200-e.x);sp=140;e.hp-=10*dt;}
  else if(d<520&&!LineBlocked(e,player)){
   if(d<160)a+=PI;else if(d<=240)a+=PI/2*std::sin(elapsed+e.phase);
   if(e.cd<=0){Fire(e,true);e.cd=Rand(.8f,1.6f);}
  }else a=e.phase+std::sin(elapsed*.4f+e.phase);
  Move(e,std::cos(a)*sp*dt,std::sin(a)*sp*dt);
 }
 for(int i=(int)bullets.size()-1;i>=0;i--){
  auto& b=bullets[i];b.life-=dt;bool remove=b.life<=0;int steps=std::max(1,(int)std::ceil(850*dt/7));
  for(int j=0;j<steps&&!remove;j++){
   b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
   if(b.x<0||b.y<0||b.x>WORLD||b.y>WORLD||Blocked(b.x,b.y)){remove=true;break;}
   if(b.enemy){if(Distance(b.x,b.y,player.x,player.y)<18){player.hp-=11;Burst(b.x,b.y);remove=true;}}
   else for(auto& e:enemies)if(e.hp>0&&Distance(b.x,b.y,e.x,e.y)<19){e.hp-=25;Burst(b.x,b.y);if(e.hp<=0)kills++;remove=true;break;}
  }
  if(remove)bullets.erase(bullets.begin()+i);
 }
 for(int i=(int)enemies.size()-1;i>=0;i--)if(enemies[i].hp<=0){loot.push_back({enemies[i].x,enemies[i].y,Rand(0,1)<.3f});enemies.erase(enemies.begin()+i);}
 for(int i=(int)loot.size()-1;i>=0;i--)if(Distance(player.x,player.y,loot[i].x,loot[i].y)<30){if(loot[i].med){medkits++;Message(L"Medkit collected - E to heal");}else{reserveAmmo+=45;Message(L"+45 ammunition");}loot.erase(loot.begin()+i);}
 for(int i=(int)particles.size()-1;i>=0;i--){auto& p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.life<=0)particles.erase(particles.begin()+i);}
 if(player.hp<=0){player.hp=0;mode=Mode::Lost;mouseDown=false;}else if(enemies.empty()){mode=Mode::Won;mouseDown=false;}
}
Color RGBColor(int r,int g,int b,int a=255){return Color((BYTE)a,(BYTE)r,(BYTE)g,(BYTE)b);}
void Rect(Graphics& g,float x,float y,float w,float h,Color c){SolidBrush b(c);g.FillRectangle(&b,RectF(x,y,w,h));}
void Circle(Graphics& g,float x,float y,float r,Color c){SolidBrush b(c);g.FillEllipse(&b,RectF(x-r,y-r,r*2,r*2));}
void Text(Graphics& g,const std::wstring& s,float x,float y,float size,Color c,bool bold=false){Font f(L"Segoe UI",size,bold?FontStyleBold:FontStyleRegular,UnitPixel);SolidBrush b(c);g.DrawString(s.c_str(),-1,&f,PointF(x,y),&b);}
void DrawActor(Graphics& g,const Actor& a,bool enemy){
 Circle(g,a.x+3,a.y+7,19,RGBColor(0,0,0,60));Image* image=enemy?enemyImage.get():playerImage.get();
 if(image&&image->GetLastStatus()==Ok){float iw=(float)image->GetWidth(),ih=(float)image->GetHeight(),scale=52/std::max(iw,ih);g.DrawImage(image,RectF(a.x-iw*scale/2,a.y-ih*scale/2,iw*scale,ih*scale));}
 else{Circle(g,a.x,a.y,17,enemy?RGBColor(184,117,99):RGBColor(165,207,113));Circle(g,a.x+std::cos(a.angle)*5,a.y+std::sin(a.angle)*5,10,enemy?RGBColor(89,60,57):RGBColor(43,74,62));}
 Pen gun(RGBColor(24,36,46),7);g.DrawLine(&gun,PointF(a.x+std::cos(a.angle)*9,a.y+std::sin(a.angle)*9),PointF(a.x+std::cos(a.angle)*36,a.y+std::sin(a.angle)*36));
 if(enemy&&a.hp<65){Rect(g,a.x-17,a.y-29,34,3,RGBColor(20,32,41));Rect(g,a.x-17,a.y-29,34*std::max(0.f,a.hp)/65,3,RGBColor(255,157,128));}
}
void Draw(Graphics& g){
 g.SetSmoothingMode(SmoothingModeAntiAlias);g.SetInterpolationMode(InterpolationModeHighQualityBicubic);
 Rect(g,0,0,VW,VH,RGBColor(9,14,20));
 if(mode!=Mode::Menu){
  auto save=g.Save();g.TranslateTransform(VW/2-player.x,VH/2-player.y);
  Rect(g,0,0,WORLD,WORLD,RGBColor(35,56,52));Pen grid(RGBColor(255,255,255,8),1);
  for(float i=0;i<=WORLD;i+=80){g.DrawLine(&grid,i,0.f,i,WORLD);g.DrawLine(&grid,0.f,i,WORLD,i);}
  for(int i=0;i<100;i++){float x=(float)((i*389+135)%2400),y=(float)((i*673+211)%2400);Circle(g,x,y,8.f+(i%5)*3,RGBColor(48,70,59));Circle(g,x+8,y-7,6,RGBColor(57,81,63));}
  for(auto& w:walls){Rect(g,w.x+7,w.y+9,w.w,w.h,RGBColor(0,0,0,75));Rect(g,w.x,w.y,w.w,w.h,RGBColor(67,84,90));Rect(g,w.x+5,w.y+5,w.w-10,w.h-10,RGBColor(52,67,75));Rect(g,w.x+10,w.y+10,w.w-20,3,RGBColor(96,112,120));}
  for(auto& l:loot){Circle(g,l.x,l.y,17,RGBColor(181,238,109,25));Rect(g,l.x-8,l.y-8,16,16,l.med?RGBColor(187,223,158):RGBColor(212,187,125));Text(g,l.med?L"+":L"=",l.x-7,l.y-13,18,RGBColor(33,52,44),true);}
  for(auto& e:enemies)DrawActor(g,e,true);DrawActor(g,player,false);
  for(auto& b:bullets){Pen pen(b.enemy?RGBColor(255,179,150):RGBColor(225,251,165),2);g.DrawLine(&pen,b.x,b.y,b.x-b.vx*.013f,b.y-b.vy*.013f);}
  for(auto& p:particles)Circle(g,p.x,p.y,2,RGBColor(255,189,121));
  GraphicsPath shade(FillModeAlternate);shade.AddRectangle(RectF(-5000,-5000,12000,12000));shade.AddEllipse(RectF(1200-zoneRadius,1200-zoneRadius,zoneRadius*2,zoneRadius*2));SolidBrush sb(RGBColor(112,139,235,55));g.FillPath(&sb,&shade);Pen zp(RGBColor(155,185,255),4);g.DrawEllipse(&zp,RectF(1200-zoneRadius,1200-zoneRadius,zoneRadius*2,zoneRadius*2));
  g.Restore(save);
  Rect(g,24,24,228,92,RGBColor(10,17,25,235));Text(g,L"OPERATOR / HEALTH",40,35,12,RGBColor(149,168,185));Text(g,std::to_wstring((int)std::ceil(player.hp)),40,52,28,RGBColor(230,237,244),true);Rect(g,40,98,180,5,RGBColor(57,67,74));Rect(g,40,98,180*player.hp/100,5,RGBColor(181,238,109));
  Rect(g,570,24,140,80,RGBColor(10,17,25,235));Text(g,L"ALIVE",588,35,12,RGBColor(149,168,185));Text(g,std::to_wstring(enemies.size()+(player.hp>0?1:0)),588,52,28,RGBColor(230,237,244),true);
  int remaining=std::max(0,180-(int)elapsed);wchar_t time[20];swprintf(time,20,L"%02d:%02d",remaining/60,remaining%60);
  Rect(g,1040,24,216,80,RGBColor(10,17,25,235));Text(g,L"ZONE CLOSES",1058,35,12,RGBColor(149,168,185));Text(g,time,1058,52,28,RGBColor(230,237,244),true);
  Rect(g,24,728,810,48,RGBColor(10,17,25,235));Text(g,L"WASD move   SHIFT sprint   Mouse fire   R reload   E heal   ESC pause",40,742,16,RGBColor(192,204,215));Rect(g,24,714,160,3,RGBColor(57,67,74));Rect(g,24,714,160*stamina/100,3,RGBColor(169,194,212));
  Rect(g,1000,680,256,96,RGBColor(10,17,25,235));Text(g,L"RIFLE / AMMO",1018,690,12,RGBColor(149,168,185));Text(g,reloadTime>0?L"RELOADING":std::to_wstring(mag)+L" / "+std::to_wstring(reserveAmmo),1018,707,27,RGBColor(230,237,244),true);Text(g,L"MEDKITS "+std::to_wstring(medkits)+L"   KILLS "+std::to_wstring(kills),1018,748,13,RGBColor(149,168,185));
  // Minimap, with the safe circle clipped to the map bounds.
  Rect(g,1095,125,161,161,RGBColor(10,17,25));Rect(g,1100,130,151,151,RGBColor(42,60,55));auto mini=g.Save();g.SetClip(RectF(1100,130,151,151));float scale=151/WORLD;Pen mp(RGBColor(155,185,255),1);g.DrawEllipse(&mp,RectF(1100+(1200-zoneRadius)*scale,130+(1200-zoneRadius)*scale,zoneRadius*2*scale,zoneRadius*2*scale));for(auto& w:walls)Rect(g,1100+w.x*scale,130+w.y*scale,w.w*scale,w.h*scale,RGBColor(107,119,122));Circle(g,1100+player.x*scale,130+player.y*scale,3,RGBColor(197,244,134));g.Restore(mini);
  if(toastTime>0)Text(g,toast,410,135,20,RGBColor(181,238,109),true);
  if(mode==Mode::Playing){Pen cross(RGBColor(234,245,218),1);g.DrawEllipse(&cross,RectF(mouse.x-6,mouse.y-6,12,12));g.DrawLine(&cross,mouse.x-12,mouse.y,mouse.x-8,mouse.y);g.DrawLine(&cross,mouse.x+8,mouse.y,mouse.x+12,mouse.y);}
 }
 if(mode!=Mode::Playing){
  Rect(g,0,0,VW,VH,RGBColor(9,14,20,215));Rect(g,300,160,680,480,RGBColor(16,25,34));
  Text(g,L"TOP-DOWN SURVIVAL / SOLO VS BOTS",340,197,14,RGBColor(181,238,109),true);
  std::wstring title=mode==Mode::Menu?L"ZONEFALL":mode==Mode::Paused?L"PAUSED":mode==Mode::Won?L"VICTORY":L"MISSION ENDED";
  Text(g,title,336,237,60,RGBColor(230,237,244),true);
  if(mode==Mode::Menu){Text(g,L"One arena. Fifteen opponents. A closing perimeter.",340,330,22,RGBColor(158,175,190));Text(g,L"Use cover, collect supplies, and be the last survivor.",340,368,20,RGBColor(158,175,190));}
  else if(mode==Mode::Paused)Text(g,L"Your match is paused. Press Enter to continue.",340,350,22,RGBColor(158,175,190));
  else Text(g,std::to_wstring(kills)+L" eliminations / "+std::to_wstring((int)elapsed)+L" seconds survived",340,350,22,RGBColor(158,175,190));
  Rect(g,340,440,600,60,RGBColor(181,238,109));Text(g,mode==Mode::Paused?L"PRESS ENTER TO CONTINUE":L"PRESS ENTER OR CLICK TO DEPLOY",363,455,22,RGBColor(24,32,20),true);
  Text(g,L"Your artwork: assets/player.png and assets/enemy.png",340,534,18,RGBColor(158,175,190));Text(g,L"Offline prototype / C++17 / No external game engine",340,575,15,RGBColor(120,141,157));
 }
}
void Render(HWND hwnd){
 PAINTSTRUCT ps;HDC dc=BeginPaint(hwnd,&ps);RECT rc;GetClientRect(hwnd,&rc);int w=rc.right,h=rc.bottom;
 if(w>0&&h>0){HDC mem=CreateCompatibleDC(dc);HBITMAP bmp=CreateCompatibleBitmap(dc,w,h);HGDIOBJ old=SelectObject(mem,bmp);{Graphics g(mem);g.ScaleTransform(w/VW,h/VH);Draw(g);}BitBlt(dc,0,0,w,h,mem,0,0,SRCCOPY);SelectObject(mem,old);DeleteObject(bmp);DeleteDC(mem);}
 EndPaint(hwnd,&ps);
}
LRESULT CALLBACK WndProc(HWND hwnd,UINT msg,WPARAM wp,LPARAM lp){
 switch(msg){
 case WM_ERASEBKGND:return 1;
 case WM_PAINT:Render(hwnd);return 0;
 case WM_MOUSEMOVE:{RECT r;GetClientRect(hwnd,&r);if(r.right&&r.bottom){mouse.x=(short)LOWORD(lp)*VW/r.right;mouse.y=(short)HIWORD(lp)*VH/r.bottom;}return 0;}
 case WM_LBUTTONDOWN:
  if(mode==Mode::Menu||mode==Mode::Won||mode==Mode::Lost)Begin();else if(mode==Mode::Playing){mouseDown=true;SetCapture(hwnd);}return 0;
 case WM_LBUTTONUP:mouseDown=false;ReleaseCapture();return 0;
 case WM_CAPTURECHANGED:mouseDown=false;return 0;
 case WM_KEYDOWN:{bool repeated=(lp&(1LL<<30))!=0;if(wp<256)keys[wp]=true;if(repeated)return 0;
  if(wp==VK_RETURN){if(mode==Mode::Paused)mode=Mode::Playing;else if(mode!=Mode::Playing)Begin();}
  if(wp==VK_ESCAPE){if(mode==Mode::Playing){mode=Mode::Paused;mouseDown=false;}else if(mode==Mode::Paused)mode=Mode::Playing;}
  if(mode==Mode::Playing){if(wp=='R')Reload();if(wp=='E')Heal();}return 0;}
 case WM_KEYUP:if(wp<256)keys[wp]=false;return 0;
 case WM_KILLFOCUS:std::fill(std::begin(keys),std::end(keys),false);mouseDown=false;if(mode==Mode::Playing)mode=Mode::Paused;return 0;
 case WM_SETCURSOR:if(LOWORD(lp)==HTCLIENT){SetCursor(LoadCursor(nullptr,IDC_CROSS));return TRUE;}break;
 case WM_DESTROY:PostQuitMessage(0);return 0;
 }
 return DefWindowProc(hwnd,msg,wp,lp);
}
int WINAPI wWinMain(HINSTANCE instance,HINSTANCE,LPWSTR,int show){
 wchar_t exe[MAX_PATH];if(GetModuleFileName(nullptr,exe,MAX_PATH)){std::wstring dir(exe);auto n=dir.find_last_of(L"\\/");if(n!=std::wstring::npos)SetCurrentDirectory(dir.substr(0,n).c_str());}
 GdiplusStartupInput input;ULONG_PTR token=0;if(GdiplusStartup(&token,&input,nullptr)!=Ok)return 1;
 playerImage=std::make_unique<Image>(L"assets/player.png");enemyImage=std::make_unique<Image>(L"assets/enemy.png");
 WNDCLASS wc{};wc.lpfnWndProc=WndProc;wc.hInstance=instance;wc.lpszClassName=L"ZonefallWindow";wc.hCursor=LoadCursor(nullptr,IDC_CROSS);RegisterClass(&wc);
 RECT r{0,0,(LONG)VW,(LONG)VH};AdjustWindowRect(&r,WS_OVERLAPPEDWINDOW,FALSE);
 windowHandle=CreateWindow(wc.lpszClassName,L"ZONEFALL - C++ Survival Arena",WS_OVERLAPPEDWINDOW,CW_USEDEFAULT,CW_USEDEFAULT,r.right-r.left,r.bottom-r.top,nullptr,nullptr,instance,nullptr);
 if(!windowHandle){playerImage.reset();enemyImage.reset();GdiplusShutdown(token);return 1;}
 ShowWindow(windowHandle,show);
 LARGE_INTEGER freq,previous;QueryPerformanceFrequency(&freq);QueryPerformanceCounter(&previous);bool running=true;
 while(running){MSG msg;while(PeekMessage(&msg,nullptr,0,0,PM_REMOVE)){if(msg.message==WM_QUIT){running=false;break;}TranslateMessage(&msg);DispatchMessage(&msg);}if(!running)break;
  LARGE_INTEGER now;QueryPerformanceCounter(&now);float dt=(float)((double)(now.QuadPart-previous.QuadPart)/freq.QuadPart);previous=now;Update(std::min(dt,.035f));InvalidateRect(windowHandle,nullptr,FALSE);UpdateWindow(windowHandle);Sleep(10);
 }
 playerImage.reset();enemyImage.reset();GdiplusShutdown(token);return 0;
}
